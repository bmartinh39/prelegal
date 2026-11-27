import type { DatabaseSync } from 'node:sqlite';
import { z } from 'zod';
import type { ConversationState } from '@/conversation/types';
import type { Answers, TemplateId } from '@/document/types';

const answerValueSchema = z.union([
  z.string(),
  z.number(),
  z.boolean(),
  z.array(z.string()),
  z.null(),
]);

const answerSchema = z.object({
  value: answerValueSchema,
  state: z.enum(['confirmed', 'proposed', 'ambiguous']),
  provenance: z.enum(['user', 'ai']),
  updatedAt: z.string(),
});

const answersSchema = z.record(z.string(), answerSchema);

const chatMessageSchema = z.object({
  id: z.string(),
  role: z.enum(['assistant', 'user']),
  text: z.string(),
  kind: z.enum([
    'greeting',
    'question',
    'answer',
    'clarification',
    'confirmation',
    'update',
    'completion',
  ]),
  questionKey: z.string().optional(),
  createdAt: z.string(),
});

const conversationSchema = z.object({
  messages: z.array(chatMessageSchema),
  pendingConfirmation: z
    .object({
      key: z.string(),
      value: answerValueSchema,
      questionLabel: z.string(),
      provenance: z.enum(['user', 'ai']).default('user'),
    })
    .nullable(),
});

const templateIdSchema = z.enum(['mutual-nda', 'unilateral-nda', 'software-pilot', 'dpa']);

export interface DraftRecord {
  id: string;
  templateId: TemplateId;
  templateVersion: string;
  answers: Answers;
  conversation: ConversationState;
  revision: number;
  createdAt: string;
  updatedAt: string;
}

type Row = Record<string, unknown>;

function parseRow(row: Row): DraftRecord {
  return {
    id: String(row.id),
    templateId: templateIdSchema.parse(row.template_id),
    templateVersion: String(row.template_version),
    answers: answersSchema.parse(JSON.parse(String(row.answers))),
    conversation: conversationSchema.parse(JSON.parse(String(row.conversation))),
    revision: Number(row.revision),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
  };
}

export class DraftRepository {
  constructor(private readonly database: DatabaseSync) {}

  create(record: DraftRecord): void {
    this.database
      .prepare(
        `INSERT INTO drafts
          (id, template_id, template_version, answers, conversation, revision, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        record.id,
        record.templateId,
        record.templateVersion,
        JSON.stringify(record.answers),
        JSON.stringify(record.conversation),
        record.revision,
        record.createdAt,
        record.updatedAt,
      );

    this.insertRevision(record);
  }

  get(id: string): DraftRecord | null {
    const row = this.database.prepare('SELECT * FROM drafts WHERE id = ?').get(id) as
      | Row
      | undefined;
    return row ? parseRow(row) : null;
  }

  list(): DraftRecord[] {
    const rows = this.database
      .prepare('SELECT * FROM drafts ORDER BY updated_at DESC')
      .all() as Row[];
    return rows.map(parseRow);
  }

  save(record: DraftRecord): void {
    this.database.exec('BEGIN');
    try {
      const result = this.database
        .prepare(
          `UPDATE drafts
           SET template_version = ?, answers = ?, conversation = ?, revision = ?, updated_at = ?
           WHERE id = ?`,
        )
        .run(
          record.templateVersion,
          JSON.stringify(record.answers),
          JSON.stringify(record.conversation),
          record.revision,
          record.updatedAt,
          record.id,
        );

      if (result.changes === 0) {
        throw new Error(`No existe el borrador ${record.id}.`);
      }

      this.insertRevision(record);
      this.database.exec('COMMIT');
    } catch (error) {
      this.database.exec('ROLLBACK');
      throw error;
    }
  }

  revisions(draftId: string): { revision: number; createdAt: string }[] {
    return this.database
      .prepare(
        'SELECT revision, created_at FROM draft_revisions WHERE draft_id = ? ORDER BY revision ASC',
      )
      .all(draftId)
      .map((row) => ({
        revision: Number((row as Row).revision),
        createdAt: String((row as Row).created_at),
      }));
  }

  private insertRevision(record: DraftRecord): void {
    this.database
      .prepare(
        `INSERT INTO draft_revisions
          (draft_id, revision, answers, conversation, created_at)
         VALUES (?, ?, ?, ?, ?)`,
      )
      .run(
        record.id,
        record.revision,
        JSON.stringify(record.answers),
        JSON.stringify(record.conversation),
        record.updatedAt,
      );
  }
}
