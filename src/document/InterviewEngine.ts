import type { TemplateVersion } from './TemplateVersion';
import type { Answers, Question } from './types';
import { isAnswered } from './validation';

export interface InterviewProgress {
  answered: number;
  total: number;
  percent: number;
}

export class InterviewEngine {
  constructor(readonly template: TemplateVersion) {}

  applicableQuestions(answers: Answers): Question[] {
    return this.template.questions.filter((question) => question.when?.(answers) ?? true);
  }

  nextQuestion(answers: Answers): Question | null {
    return (
      this.applicableQuestions(answers).find((question) => !isAnswered(answers[question.key])) ??
      null
    );
  }

  missingQuestions(answers: Answers): Question[] {
    return this.applicableQuestions(answers).filter(
      (question) => !isAnswered(answers[question.key]),
    );
  }

  progress(answers: Answers): InterviewProgress {
    const applicable = this.applicableQuestions(answers);
    const answered = applicable.filter((question) => isAnswered(answers[question.key])).length;
    return {
      answered,
      total: applicable.length,
      percent: applicable.length === 0 ? 100 : Math.round((answered / applicable.length) * 100),
    };
  }
}
