import { randomUUID } from 'node:crypto';
import { displayAnswer } from '@/conversation/display';
import { isLlmConfigured } from '@/conversation/interpret';
import { InterviewService } from '@/conversation/InterviewService';
import type { ConversationState } from '@/conversation/types';
import { getDatabase } from '@/db/database';
import { DraftRepository, type DraftRecord } from '@/db/drafts';
import { Draft } from '@/document/Draft';
import { slugify } from '@/document/format';
import { InterviewEngine, type InterviewProgress } from '@/document/InterviewEngine';
import { getTemplate } from '@/document/templates/registry';
import type {
  Answers,
  AnswerValue,
  LegalReview,
  Question,
  RenderedDocument,
  TemplateId,
} from '@/document/types';
import { renderDocx } from '@/export/docx';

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
  question: Question | null;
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
    const record = this.repository.get(id);
    return record ? this.toView(record) : null;
  }

  list(): DraftSummary[] {
    return this.repository.list().map((record) => {
      const template = getTemplate(record.templateId, record.templateVersion);
      const draft = Draft.fromSnapshot(template, record);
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

  async sendMessage(id: string, text: string): Promise<DraftView | null> {
    const record = this.repository.get(id);
    if (!record) return null;

    const template = getTemplate(record.templateId, record.templateVersion);
    const draft = Draft.fromSnapshot(template, record);
    const result = await new InterviewService(draft, record.conversation).receiveText(text);
    return this.persist(record, result.draft, result.conversation);
  }

  answer(id: string, key: string, value: AnswerValue): DraftView | null {
    const record = this.repository.get(id);
    if (!record) return null;

    const template = getTemplate(record.templateId, record.templateVersion);
    const draft = Draft.fromSnapshot(template, record);
    const result = new InterviewService(draft, record.conversation).receiveAnswer(key, value);
    return this.persist(record, result.draft, result.conversation);
  }

  async exportDocx(id: string): Promise<{ buffer: Buffer; filename: string } | null> {
    const record = this.repository.get(id);
    if (!record) return null;

    const template = getTemplate(record.templateId, record.templateVersion);
    const draft = Draft.fromSnapshot(template, record);
    const document = draft.render({ requireComplete: true });
    const buffer = await renderDocx(document);
    const filename = `${slugify(template.metadata.title)}-${new Date().toISOString().slice(0, 10)}.docx`;
    return { buffer, filename };
  }

  private persist(
    record: DraftRecord,
    draft: Draft,
    conversation: ConversationState,
  ): DraftView {
    const updated: DraftRecord = {
      ...record,
      answers: draft.answers,
      conversation,
      revision: draft.revision,
      updatedAt: new Date().toISOString(),
    };
    this.repository.save(updated);
    return this.toView(updated);
  }

  private toView(record: DraftRecord): DraftView {
    const template = getTemplate(record.templateId, record.templateVersion);
    const draft = Draft.fromSnapshot(template, record);
    const pending = record.conversation.pendingConfirmation;
    const pendingQuestion = pending ? template.question(pending.key) : undefined;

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
      question: draft.nextQuestion,
      progress: new InterviewEngine(template).progress(draft.answers),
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
