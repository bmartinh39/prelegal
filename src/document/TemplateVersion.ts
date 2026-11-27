import type { Clause, ClauseContext, Question, SignatureParty, TemplateMetadata } from './types';

export class TemplateVersion {
  constructor(
    readonly metadata: TemplateMetadata,
    readonly questions: readonly Question[],
    readonly clauses: readonly Clause[],
    readonly signatureParties: (context: ClauseContext) => SignatureParty[],
  ) {}

  get id() {
    return this.metadata.id;
  }

  get version() {
    return this.metadata.version;
  }

  get isApproved() {
    return this.metadata.legalReview.status === 'approved';
  }

  get canGenerate() {
    return this.metadata.legalReview.status !== 'rejected';
  }

  question(key: string): Question | undefined {
    return this.questions.find((question) => question.key === key);
  }

  assertGeneratable(): void {
    if (!this.canGenerate) {
      throw new Error(
        `La plantilla ${this.id} v${this.version} ha sido rechazada por revisión legal.`,
      );
    }
  }
}
