import { randomUUID } from 'node:crypto';
import { AnswerValidationError, type Draft } from '@/document/Draft';
import type { AnswerValue, Question } from '@/document/types';
import { isAnswered } from '@/document/validation';
import { parseYesNo } from '@/lib/text';
import { displayAnswer } from './display';
import { type Interpretation, interpretAnswer } from './interpret';
import type { ChatMessage, ConversationState, PendingConfirmation } from './types';

export interface ConversationResult {
  draft: Draft;
  conversation: ConversationState;
}

function assistantMessage(
  text: string,
  kind: ChatMessage['kind'],
  createdAt: string,
  questionKey?: string,
): ChatMessage {
  return { id: randomUUID(), role: 'assistant', text, kind, questionKey, createdAt };
}

function userMessage(text: string, createdAt: string, questionKey?: string): ChatMessage {
  return { id: randomUUID(), role: 'user', text, kind: 'answer', questionKey, createdAt };
}

function questionMessage(question: Question, createdAt: string): ChatMessage {
  const text = question.help ? `${question.prompt}\n\n${question.help}` : question.prompt;
  return assistantMessage(text, 'question', createdAt, question.key);
}

function completionMessage(createdAt: string): ChatMessage {
  return assistantMessage(
    'El borrador está completo. Revisa el documento y expórtalo a Word cuando quieras. Si necesitas cambiar alguna respuesta, pulsa «Cambiar» junto a ella en la lista de respuestas.',
    'completion',
    createdAt,
  );
}

function confirmationPrompt(question: Question, interpretation: Interpretation): string {
  const shown = displayAnswer(question, interpretation.value);
  if (interpretation.confidence === 'low') {
    return `No estoy seguro de haberte entendido. ¿Te refieres a «${shown}»?`;
  }
  return `He entendido: ${shown}. ¿Es correcto?`;
}

/**
 * Drives the interview: interprets messages for the current (or edited) question,
 * asks for confirmation of critical or uncertain values and follows up on errors.
 * A proposed value lives only in the conversation until the user confirms it.
 */
export class InterviewService {
  constructor(
    private readonly draft: Draft,
    private readonly state: ConversationState,
    private readonly now: () => string = () => new Date().toISOString(),
  ) {}

  static start(draft: Draft, now = new Date().toISOString()): ConversationResult {
    const greeting = assistantMessage(
      `Voy a preparar contigo «${draft.template.metadata.title}». Te haré unas preguntas y el documento se irá actualizando a la derecha. Puedes responder con tus palabras.`,
      'greeting',
      now,
    );
    const next = draft.nextQuestion;
    return {
      draft,
      conversation: {
        messages: [greeting, next ? questionMessage(next, now) : completionMessage(now)],
        pendingConfirmation: null,
      },
    };
  }

  /** Messages that tell the user their draft moved to a newer template version. */
  static upgraded(draft: Draft, fromVersion: string, now: string): ChatMessage[] {
    const next = draft.nextQuestion;
    return [
      assistantMessage(
        `La plantilla se ha actualizado de la v${fromVersion} a la v${draft.template.version}. He conservado tus respuestas compatibles; revisa el documento antes de exportarlo.`,
        'update',
        now,
      ),
      next ? questionMessage(next, now) : completionMessage(now),
    ];
  }

  /**
   * Handles free text. Without `targetKey` it answers the pending confirmation or the
   * next open question; with `targetKey` it changes an earlier answer.
   */
  async receiveText(raw: string, targetKey?: string): Promise<ConversationResult> {
    const text = raw.trim();
    if (!text) throw new AnswerValidationError('Escribe una respuesta.');

    const now = this.now();
    const pending = this.state.pendingConfirmation;

    if (pending) {
      if (targetKey && targetKey !== pending.key) throw this.pendingError();
      const message = userMessage(text, now, pending.key);
      const yesNo = parseYesNo(text);
      if (yesNo === true) return this.confirmPending(pending, message);
      if (yesNo === false) return this.rejectPending(pending, message);
      return this.applyInterpreted(this.requireQuestion(pending.key), text, message);
    }

    const question = targetKey ? this.requireQuestion(targetKey) : this.draft.nextQuestion;
    const message = userMessage(text, now, question?.key);
    if (!question) {
      return this.reply([message, completionMessage(now)]);
    }
    return this.applyInterpreted(question, text, message);
  }

  /** Handles a structured value from the UI (buttons, date and number inputs). */
  receiveAnswer(key: string, value: AnswerValue): ConversationResult {
    if (this.state.pendingConfirmation) throw this.pendingError();
    const question = this.requireQuestion(key);
    const now = this.now();
    const message = userMessage(displayAnswer(question, value), now, key);

    try {
      const draft = this.draft.answer(key, value, { provenance: 'user', now });
      return this.commit(question, draft, message, now);
    } catch (error) {
      if (error instanceof AnswerValidationError)
        return this.clarify(question, error.message, message);
      throw error;
    }
  }

  private async applyInterpreted(
    question: Question,
    text: string,
    message: ChatMessage,
  ): Promise<ConversationResult> {
    const interpretation = await interpretAnswer(question, text, this.draft.answers);
    const now = this.now();

    if (!interpretation) {
      return this.clarify(
        question,
        'No he podido interpretar la respuesta. Prueba a responder de otra forma.',
        message,
      );
    }

    let draft: Draft;
    try {
      draft = this.draft.answer(question.key, interpretation.value, {
        provenance: interpretation.provenance,
        now,
      });
    } catch (error) {
      if (error instanceof AnswerValidationError)
        return this.clarify(question, error.message, message);
      throw error;
    }

    const needsConfirmation =
      question.critical === true ||
      interpretation.confidence === 'low' ||
      interpretation.provenance === 'ai';

    if (!needsConfirmation) return this.commit(question, draft, message, now);

    return {
      draft: this.draft,
      conversation: {
        messages: [
          ...this.state.messages,
          message,
          assistantMessage(
            confirmationPrompt(question, interpretation),
            'confirmation',
            now,
            question.key,
          ),
        ],
        pendingConfirmation: {
          key: question.key,
          value: interpretation.value,
          questionLabel: question.label,
          provenance: interpretation.provenance,
        },
      },
    };
  }

  private confirmPending(pending: PendingConfirmation, message: ChatMessage): ConversationResult {
    const now = this.now();
    const question = this.requireQuestion(pending.key);
    const draft = this.draft.answer(pending.key, pending.value, {
      provenance: pending.provenance,
      now,
    });
    return this.commit(question, draft, message, now);
  }

  private rejectPending(pending: PendingConfirmation, message: ChatMessage): ConversationResult {
    const now = this.now();
    const question = this.requireQuestion(pending.key);
    const previous = this.draft.answers[pending.key];

    const text = isAnswered(previous)
      ? `De acuerdo. Escribe el valor correcto para «${question.label}». Hasta entonces se mantiene el anterior: ${displayAnswer(question, previous.value)}.`
      : `De acuerdo. ${question.prompt}`;
    return this.reply([message, assistantMessage(text, 'clarification', now, question.key)]);
  }

  /** Stores a confirmed answer, reports edits and cleared dependent answers, and moves on. */
  private commit(
    question: Question,
    draft: Draft,
    message: ChatMessage,
    now: string,
  ): ConversationResult {
    const messages = [message];
    const wasEdit = isAnswered(this.draft.answers[question.key]);
    const cleared = this.draft.template.questions.filter(
      (other) =>
        other.key !== question.key && this.draft.answers[other.key] && !draft.answers[other.key],
    );

    if (wasEdit || cleared.length > 0) {
      const parts = [`He actualizado «${question.label}».`];
      if (cleared.length > 0) {
        parts.push(
          `Con este cambio he retirado ${cleared.length === 1 ? 'la respuesta' : 'las respuestas'} que dependía${cleared.length === 1 ? '' : 'n'} de ella: ${cleared.map((other) => `«${other.label}»`).join(', ')}.`,
        );
      }
      messages.push(assistantMessage(parts.join(' '), 'update', now, question.key));
    }

    return this.advance(draft, messages, now);
  }

  private advance(draft: Draft, messages: ChatMessage[], now: string): ConversationResult {
    const next = draft.nextQuestion;
    return {
      draft,
      conversation: {
        messages: [
          ...this.state.messages,
          ...messages,
          next ? questionMessage(next, now) : completionMessage(now),
        ],
        pendingConfirmation: null,
      },
    };
  }

  private clarify(question: Question, error: string, message: ChatMessage): ConversationResult {
    return this.reply([
      message,
      assistantMessage(`${error}\n\n${question.prompt}`, 'clarification', this.now(), question.key),
    ]);
  }

  private reply(messages: ChatMessage[]): ConversationResult {
    return {
      draft: this.draft,
      conversation: { messages: [...this.state.messages, ...messages], pendingConfirmation: null },
    };
  }

  private requireQuestion(key: string): Question {
    const question = this.draft.template.question(key);
    if (!question) {
      throw new AnswerValidationError(`La pregunta «${key}» no existe en esta plantilla.`);
    }
    return question;
  }

  private pendingError(): AnswerValidationError {
    return new AnswerValidationError(
      'Confirma o corrige el dato pendiente antes de cambiar otra respuesta.',
    );
  }
}
