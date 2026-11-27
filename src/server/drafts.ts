import { randomUUID } from 'node:crypto';
import { displayAnswer } from '@/conversation/display';
import { InterviewService } from '@/conversation/InterviewService';
import { isLlmConfigured } from '@/conversation/interpret';
import type { ConversationState } from '@/conversation/types';
import { getDatabase } from '@/db/database';
import { type DraftRecord, DraftRepository } from '@/db/drafts';
import { Draft } from '@/document/Draft';
import { slugify } from '@/document/format';
import { InterviewEngine, type InterviewProgress } from '@/document/InterviewEngine';
import { getTemplate } from '@/document/templates/registry';
import type {
  Answers,
  AnswerValue,
  LegalReview,
  Question,
  QuestionOption,
  QuestionType,
  RenderedDocument,
  TemplateId,
} from '@/document/types';
import { isAnswered } from '@/document/validation';
import { renderDocx } from '@/export/docx';

/** Serializable subset of a question that the client can render. */
export interface QuestionView {
  key: string;
  section: string;
  label: string;
  prompt: string;
  help?: string;
  type: QuestionType;
  options?: readonly QuestionOption[];
}

export interface AnsweredQuestion {
  question: QuestionView;
  value: AnswerValue;
  displayValue: string;
}

function toQuestionView(question: Question): QuestionView {
  const { key, section, label, prompt, help, type, options } = question;
  return { key, section, label, prompt, help, type, options };
}

export interface DraftView {
  draft: {
    id: string;
    templateId: TemplateId;
    templateTitle: string;
    templateVersion: string;
    revision: number;
    createdAt: string;
    updatedAt: string;
  };
  template: {
    id: TemplateId;
    title: string;
    description: string;
    legalReview: LegalReview;
  };
  answers: Answers;
  conversation: ConversationState;
  question: QuestionView | null;
  answered: AnsweredQuestion[];
  progress: InterviewProgress;
  document: RenderedDocument;
  confirmation: { key: string; label: string; displayValue: string } | null;
  llmEnabled: boolean;
}

export interface DraftSummary {
  id: string;
  templateId: TemplateId;
  title: string;
  updatedAt: string;
  progress: InterviewProgress;
  complete: boolean;
}

interface LoadedDraft {
  record: DraftRecord;
  draft: Draft;
  upgraded: boolean;
}

/** Compares "major.minor.patch" versions numerically. */
function compareVersions(a: string, b: string): number {
  const left = a.split('.').map(Number);
  const right = b.split('.').map(Number);
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const difference = (left[index] ?? 0) - (right[index] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}

export class DraftService {
  constructor(private readonly repository: DraftRepository) {}

  create(templateId: TemplateId): DraftView {
    const template = getTemplate(templateId);
    const id = randomUUID();
    const draft = Draft.create(id, template);
    const started = InterviewService.start(draft);
    const now = new Date().toISOString();

    const record: DraftRecord = {
      id,
      templateId,
      templateVersion: template.version,
      answers: started.draft.answers,
      conversation: started.conversation,
      revision: started.draft.revision,
      createdAt: now,
      updatedAt: now,
    };

    this.repository.create(record);
    return this.toView(record);
  }

  get(id: string): DraftView | null {
    const loaded = this.load(id);
    return loaded ? this.toView(loaded.record) : null;
  }

  list(): DraftSummary[] {
    return this.repository.list().map((stored) => {
      const { record, draft } = this.upgradeIfOutdated(stored);
      const template = draft.template;
      return {
        id: record.id,
        templateId: record.templateId,
        title: template.metadata.title,
        updatedAt: record.updatedAt,
        progress: new InterviewEngine(template).progress(draft.answers),
        complete: draft.isComplete,
      };
    });
  }

  async sendMessage(id: string, text: string, questionKey?: string): Promise<DraftView | null> {
    const loaded = this.load(id);
    if (!loaded) return null;

    const { record, draft, upgraded } = loaded;
    // The client acted on the old version; show it the upgraded draft instead of applying the message.
    if (upgraded) return this.toView(record);
    const result = await new InterviewService(draft, record.conversation).receiveText(
      text,
      questionKey,
    );
    return this.persist(record, result.draft, result.conversation);
  }

  answer(id: string, key: string, value: AnswerValue): DraftView | null {
    const loaded = this.load(id);
    if (!loaded) return null;

    const { record, draft, upgraded } = loaded;
    if (upgraded) return this.toView(record);
    const result = new InterviewService(draft, record.conversation).receiveAnswer(key, value);
    return this.persist(record, result.draft, result.conversation);
  }

  async exportDocx(id: string): Promise<{ buffer: Buffer; filename: string } | null> {
    const loaded = this.load(id);
    if (!loaded) return null;

    const { draft } = loaded;
    const template = draft.template;
    const document = draft.render({ requireComplete: true });
    const buffer = await renderDocx(document);
    const filename = `${slugify(template.metadata.title)}-${new Date().toISOString().slice(0, 10)}.docx`;
    return { buffer, filename };
  }

  private load(id: string): LoadedDraft | null {
    const record = this.repository.get(id);
    return record ? this.upgradeIfOutdated(record) : null;
  }

  /** Drafts started on an older template version move to the current one when opened. */
  private upgradeIfOutdated(record: DraftRecord): LoadedDraft {
    const template = getTemplate(record.templateId);
    if (record.templateVersion === template.version) {
      return { record, draft: Draft.fromSnapshot(template, record), upgraded: false };
    }
    if (compareVersions(record.templateVersion, template.version) > 0) {
      throw new Error(
        `El borrador ${record.id} usa la v${record.templateVersion} de ${template.id}, más reciente que la disponible (v${template.version}).`,
      );
    }

    const now = new Date().toISOString();
    const draft = Draft.upgrade(template, record, now);
    const conversation = InterviewService.upgraded(draft, record.templateVersion, now);
    const updated = this.save(record, draft, {
      messages: [...record.conversation.messages, ...conversation],
      pendingConfirmation: null,
    });
    return { record: updated, draft, upgraded: true };
  }

  private persist(record: DraftRecord, draft: Draft, conversation: ConversationState): DraftView {
    return this.toView(this.save(record, draft, conversation));
  }

  private save(record: DraftRecord, draft: Draft, conversation: ConversationState): DraftRecord {
    const updated: DraftRecord = {
      ...record,
      templateVersion: draft.template.version,
      answers: draft.answers,
      conversation,
      revision: draft.revision,
      updatedAt: new Date().toISOString(),
    };
    this.repository.save(updated);
    return updated;
  }

  private toView(record: DraftRecord): DraftView {
    const template = getTemplate(record.templateId, record.templateVersion);
    const draft = Draft.fromSnapshot(template, record);
    const pending = record.conversation.pendingConfirmation;
    const pendingQuestion = pending ? template.question(pending.key) : undefined;
    const engine = new InterviewEngine(template);

    return {
      draft: {
        id: record.id,
        templateId: record.templateId,
        templateTitle: template.metadata.title,
        templateVersion: template.version,
        revision: record.revision,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      },
      template: {
        id: template.metadata.id,
        title: template.metadata.title,
        description: template.metadata.description,
        legalReview: template.metadata.legalReview,
      },
      answers: draft.answers,
      conversation: record.conversation,
      question: draft.nextQuestion ? toQuestionView(draft.nextQuestion) : null,
      answered: engine
        .applicableQuestions(draft.answers)
        .filter((question) => isAnswered(draft.answers[question.key]))
        .map((question) => ({
          question: toQuestionView(question),
          value: draft.answers[question.key].value,
          displayValue: displayAnswer(question, draft.answers[question.key].value),
        })),
      progress: engine.progress(draft.answers),
      document: draft.render(),
      confirmation:
        pending && pendingQuestion
          ? {
              key: pending.key,
              label: pendingQuestion.label,
              displayValue: displayAnswer(pendingQuestion, pending.value),
            }
          : null,
      llmEnabled: isLlmConfigured(),
    };
  }
}

let service: DraftService | undefined;

export function getDraftService(): DraftService {
  if (!service) {
    service = new DraftService(new DraftRepository(getDatabase()));
  }
  return service;
}
