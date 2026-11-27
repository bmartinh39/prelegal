import { randomUUID } from 'node:crypto';
import { AnswerValidationError, Draft } from '@/document/Draft';
import type { AnswerValue, Question } from '@/document/types';
import { parseYesNo } from '@/lib/text';
import { displayAnswer } from './display';
import { interpretAnswer } from './interpret';
import type { ChatMessage, ConversationState } from './types';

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
  return {
    id: randomUUID(),
    role: 'assistant',
    text,
    kind,
    questionKey,
    createdAt,
  };
}

function questionMessage(question: Question, createdAt: string): ChatMessage {
  const text = question.help ? `${question.prompt}\n\n${question.help}` : question.prompt;
  return assistantMessage(text, 'question', createdAt, question.key);
}

function completionMessage(createdAt: string): ChatMessage {
  return assistantMessage(
    'El borrador está completo. Revisa el documento y expórtalo a Word cuando quieras. Si necesitas cambiar alguna respuesta, indícalo.',
    'completion',
    createdAt,
  );
}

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
    const messages = [greeting];
    const next = draft.nextQuestion;
    messages.push(next ? questionMessage(next, now) : completionMessage(now));
    return { draft, conversation: { messages, pendingConfirmation: null } };
  }

  async receiveText(raw: string): Promise<ConversationResult> {
    const text = raw.trim();
    if (!text) throw new AnswerValidationError('Escribe una respuesta.');

    const now = this.now();
    const userMessage: ChatMessage = {
      id: randomUUID(),
      role: 'user',
      text,
      kind: 'answer',
      createdAt: now,
    };

    if (this.state.pendingConfirmation) {
      const yesNo = parseYesNo(text);
      if (yesNo === true) return this.confirmPending(userMessage);
      if (yesNo === false) return this.rejectPending(userMessage);
      return this.applyInterpreted(this.state.pendingConfirmation.key, text, userMessage);
    }

    const question = this.draft.nextQuestion;
    if (!question) {
      return {
        draft: this.draft,
        conversation: {
          messages: [...this.state.messages, userMessage, completionMessage(now)],
          pendingConfirmation: null,
        },
      };
    }

    return this.applyInterpreted(question.key, text, userMessage);
  }

  receiveAnswer(key: string, value: AnswerValue): ConversationResult {
    const question = this.draft.template.question(key);
    if (!question) {
      throw new AnswerValidationError(`La pregunta «${key}» no existe en esta plantilla.`);
    }

    const now = this.now();
    const userMessage: ChatMessage = {
      id: randomUUID(),
      role: 'user',
      text: displayAnswer(question, value),
      kind: 'answer',
      questionKey: key,
      createdAt: now,
    };

    try {
      const draft = this.draft.answer(key, value, {
        provenance: 'user',
        state: 'confirmed',
        now,
      });
      return this.advance(draft, [...this.state.messages, userMessage], now);
    } catch (error) {
      if (error instanceof AnswerValidationError) {
        return this.clarify(question, error.message, userMessage);
      }
      throw error;
    }
  }

  private async applyInterpreted(
    key: string,
    text: string,
    userMessage: ChatMessage,
  ): Promise<ConversationResult> {
    const question = this.draft.template.question(key);
    if (!question) {
      throw new AnswerValidationError(`La pregunta «${key}» no existe en esta plantilla.`);
    }

    const interpretation = await interpretAnswer(question, text, this.draft.answers);
    const now = this.now();

    if (!interpretation) {
      return this.clarify(
        question,
        'No he podido interpretar la respuesta. Prueba a responder de otra forma.',
        userMessage,
      );
    }

    try {
      const needsConfirmation = question.critical === true;
      const draft = this.draft.answer(key, interpretation.value, {
        provenance: interpretation.provenance,
        state: needsConfirmation ? 'proposed' : 'confirmed',
        now,
      });
      const messages = [...this.state.messages, userMessage];

      if (needsConfirmation) {
        messages.push(
          assistantMessage(
            `He entendido: ${displayAnswer(question, interpretation.value)}. ¿Es correcto?`,
            'confirmation',
            now,
            key,
          ),
        );
        return {
          draft,
          conversation: {
            messages,
            pendingConfirmation: {
              key,
              value: interpretation.value,
              questionLabel: question.label,
            },
          },
        };
      }

      return this.advance(draft, messages, now);
    } catch (error) {
      if (error instanceof AnswerValidationError) {
        return this.clarify(question, error.message, userMessage);
      }
      throw error;
    }
  }

  private confirmPending(userMessage: ChatMessage): ConversationResult {
    const pending = this.state.pendingConfirmation;
    if (!pending) return { draft: this.draft, conversation: this.state };

    const now = this.now();
    const draft = this.draft.confirm(pending.key, now);
    return this.advance(draft, [...this.state.messages, userMessage], now);
  }

  private rejectPending(userMessage: ChatMessage): ConversationResult {
    const pending = this.state.pendingConfirmation;
    if (!pending) return { draft: this.draft, conversation: this.state };

    const now = this.now();
    const draft = this.draft.remove(pending.key, now);
    const question = this.draft.template.question(pending.key);
    const messages = [...this.state.messages, userMessage];

    if (question) {
      messages.push(
        assistantMessage(
          `De acuerdo. ${question.prompt}`,
          'clarification',
          now,
          question.key,
        ),
      );
    }

    return { draft, conversation: { messages, pendingConfirmation: null } };
  }

  private advance(draft: Draft, messages: ChatMessage[], now: string): ConversationResult {
    const next = draft.nextQuestion;
    const nextMessages = [...messages];
    nextMessages.push(next ? questionMessage(next, now) : completionMessage(now));
    return { draft, conversation: { messages: nextMessages, pendingConfirmation: null } };
  }

  private clarify(
    question: Question,
    message: string,
    userMessage: ChatMessage,
  ): ConversationResult {
    const now = this.now();
    return {
      draft: this.draft,
      conversation: {
        messages: [
          ...this.state.messages,
          userMessage,
          assistantMessage(
            `${message}\n\n${question.prompt}`,
            'clarification',
            now,
            question.key,
          ),
        ],
        pendingConfirmation: null,
      },
    };
  }
}
