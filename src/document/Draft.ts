import { InterviewEngine } from './InterviewEngine';
import { type RenderOptions, renderDocument } from './render';
import type { TemplateVersion } from './TemplateVersion';
import type {
  Answer,
  AnswerState,
  Answers,
  AnswerValue,
  Question,
  RenderedDocument,
  TemplateId,
} from './types';
import { isPresent, validateAnswer } from './validation';

export class AnswerValidationError extends Error {}

/**
 * Drops answers whose question no longer applies, or whose value is no longer valid,
 * after another answer changed. The interview then asks them again.
 */
function withoutStaleAnswers(template: TemplateVersion, answers: Answers): Answers {
  const result = { ...answers };
  let changed = true;
  while (changed) {
    changed = false;
    for (const question of template.questions) {
      const current = result[question.key];
      if (!current) continue;
      const applies = question.when?.(result) ?? true;
      if (!applies || validateAnswer(question, current.value, result)) {
        delete result[question.key];
        changed = true;
      }
    }
  }
  return result;
}

export interface DraftSnapshot {
  id: string;
  templateId: TemplateId;
  templateVersion: string;
  answers: Answers;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

export interface AnswerOptions {
  provenance?: 'user' | 'ai';
  state?: AnswerState;
  now?: string;
}

export class Draft {
  private constructor(
    readonly id: string,
    readonly template: TemplateVersion,
    readonly answers: Answers,
    readonly revision: number,
    readonly createdAt: string,
    readonly updatedAt: string,
  ) {}

  static create(id: string, template: TemplateVersion, now = new Date().toISOString()): Draft {
    template.assertGeneratable();
    return new Draft(id, template, {}, 1, now, now);
  }

  static fromSnapshot(template: TemplateVersion, snapshot: DraftSnapshot): Draft {
    if (snapshot.templateId !== template.id || snapshot.templateVersion !== template.version) {
      throw new Error('El borrador pertenece a otra versión de la plantilla.');
    }

    for (const [key, answer] of Object.entries(snapshot.answers)) {
      const question = template.question(key);
      if (!question) {
        throw new Error(`La respuesta «${key}» no pertenece a la plantilla ${template.id}.`);
      }
      const error = validateAnswer(question, answer.value, snapshot.answers);
      if (error) throw new AnswerValidationError(error);
    }

    return new Draft(
      snapshot.id,
      template,
      snapshot.answers,
      snapshot.revision,
      snapshot.createdAt,
      snapshot.updatedAt,
    );
  }

  /**
   * Moves a draft started on an older version of `template` onto the current version.
   * Answers that the new version no longer asks for, or no longer accepts, are dropped
   * so the interview asks them again. Unconfirmed proposals are discarded.
   */
  static upgrade(template: TemplateVersion, snapshot: DraftSnapshot, now: string): Draft {
    template.assertGeneratable();
    if (snapshot.templateId !== template.id) {
      throw new Error('El borrador pertenece a otra plantilla.');
    }
    const kept = Object.fromEntries(
      Object.entries(snapshot.answers).filter(
        ([key, answer]) => template.question(key) && answer.state === 'confirmed',
      ),
    );
    return new Draft(
      snapshot.id,
      template,
      withoutStaleAnswers(template, kept),
      snapshot.revision + 1,
      snapshot.createdAt,
      now,
    );
  }

  get nextQuestion(): Question | null {
    return new InterviewEngine(this.template).nextQuestion(this.answers);
  }

  get isComplete(): boolean {
    return this.nextQuestion === null;
  }

  answer(key: string, value: AnswerValue, options: AnswerOptions = {}): Draft {
    const question = this.template.question(key);
    if (!question) {
      throw new AnswerValidationError(`La pregunta «${key}» no existe en esta plantilla.`);
    }
    if (question.when && !question.when(this.answers)) {
      throw new AnswerValidationError(
        `La pregunta «${key}» no se aplica con las respuestas actuales.`,
      );
    }

    const error = validateAnswer(question, value, this.answers);
    if (error) throw new AnswerValidationError(error);

    const now = options.now ?? new Date().toISOString();
    const answer: Answer = {
      value,
      state: options.state ?? 'confirmed',
      provenance: options.provenance ?? 'user',
      updatedAt: now,
    };

    return new Draft(
      this.id,
      this.template,
      withoutStaleAnswers(this.template, { ...this.answers, [key]: answer }),
      this.revision + 1,
      this.createdAt,
      now,
    );
  }

  confirm(key: string, now = new Date().toISOString()): Draft {
    const answer = this.answers[key];
    if (!answer) {
      throw new AnswerValidationError(`No hay ninguna respuesta para «${key}».`);
    }
    return new Draft(
      this.id,
      this.template,
      { ...this.answers, [key]: { ...answer, state: 'confirmed', updatedAt: now } },
      this.revision + 1,
      this.createdAt,
      now,
    );
  }

  remove(key: string, now = new Date().toISOString()): Draft {
    if (!this.answers[key]) return this;
    const answers = { ...this.answers };
    delete answers[key];
    return new Draft(
      this.id,
      this.template,
      withoutStaleAnswers(this.template, answers),
      this.revision + 1,
      this.createdAt,
      now,
    );
  }

  render(options?: RenderOptions): RenderedDocument {
    return renderDocument(this.template, this.answers, options);
  }

  toSnapshot(): DraftSnapshot {
    return {
      id: this.id,
      templateId: this.template.id,
      templateVersion: this.template.version,
      answers: this.answers,
      revision: this.revision,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
    };
  }
}

export function hasAnswer(answers: Answers, key: string): boolean {
  const answer = answers[key];
  return Boolean(answer && answer.state === 'confirmed' && isPresent(answer.value));
}
