export type TemplateId = 'mutual-nda' | 'unilateral-nda' | 'software-pilot' | 'dpa';

export type AnswerValue = string | number | boolean | string[] | null;

export type AnswerState = 'confirmed' | 'proposed' | 'ambiguous';

export interface Answer {
  value: AnswerValue;
  state: AnswerState;
  provenance: 'user' | 'ai';
  updatedAt: string;
}

export type Answers = Record<string, Answer>;

export type QuestionType =
  | 'text'
  | 'longtext'
  | 'date'
  | 'money'
  | 'number'
  | 'boolean'
  | 'choice'
  | 'list';

export interface QuestionOption {
  value: string;
  label: string;
}

export interface Question {
  key: string;
  section: string;
  label: string;
  prompt: string;
  help?: string;
  type: QuestionType;
  critical?: boolean;
  options?: readonly QuestionOption[];
  when?: (answers: Answers) => boolean;
  validate?: (value: AnswerValue, answers: Answers) => string | null;
}

export interface TemplateSource {
  kind: 'own-drafting' | 'oepm-reference' | 'eu-article-28';
  reference: string;
  url?: string;
  reuseTerms: string;
}

export type LegalReviewStatus = 'pending' | 'approved' | 'rejected';

export interface LegalReview {
  status: LegalReviewStatus;
  reviewer?: string;
  reviewedAt?: string;
  notes?: string;
}

export interface TemplateMetadata {
  id: TemplateId;
  version: string;
  title: string;
  description: string;
  jurisdiction: 'ES';
  language: 'es';
  source: TemplateSource;
  legalReview: LegalReview;
}

export interface ClauseContext {
  answers: Answers;
  value: (key: string) => AnswerValue;
  text: (key: string) => string;
  number: (key: string) => number;
  boolean: (key: string) => boolean;
  date: (key: string) => string;
  money: (key: string) => string;
  question: (key: string) => Question | undefined;
  formatDate: (iso: string) => string;
  formatMoney: (amount: number) => string;
}

export interface SignatureParty {
  label: string;
  name: string;
  representative?: string;
  place?: string;
  date?: string;
}

export type DocumentBlock =
  | { type: 'heading'; level: 1 | 2 | 3; text: string }
  | { type: 'paragraph'; text: string; emphasis?: 'strong' | 'muted' }
  | { type: 'list'; ordered?: boolean; items: string[] }
  | { type: 'clause'; number: string; title: string; blocks: DocumentBlock[] }
  | { type: 'table'; headers: string[]; rows: string[][] }
  | { type: 'signatures'; parties: SignatureParty[] }
  | { type: 'spacer' };

export interface RenderedDocument {
  title: string;
  subtitle: string;
  blocks: DocumentBlock[];
  incomplete: boolean;
  missing: { key: string; label: string }[];
  legalReview: LegalReview;
}

export interface Clause {
  key: string;
  title: string;
  when?: (answers: Answers) => boolean;
  render: (context: ClauseContext) => DocumentBlock[];
}
