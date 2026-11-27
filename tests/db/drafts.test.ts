import { describe, expect, it } from 'vitest';
import { openDatabase } from '@/db/database';
import { type DraftRecord, DraftRepository } from '@/db/drafts';

function record(): DraftRecord {
  return {
    id: 'draft-1',
    templateId: 'mutual-nda',
    templateVersion: '1.0.0',
    answers: {},
    conversation: { messages: [], pendingConfirmation: null },
    revision: 1,
    createdAt: '2026-11-27T10:00:00.000Z',
    updatedAt: '2026-11-27T10:00:00.000Z',
  };
}

describe('DraftRepository', () => {
  it('guarda, recupera y versiona un borrador', () => {
    const repository = new DraftRepository(openDatabase(':memory:'));
    const created = record();
    repository.create(created);

    expect(repository.get(created.id)?.templateId).toBe('mutual-nda');
    expect(repository.list()).toHaveLength(1);

    const updated: DraftRecord = {
      ...created,
      revision: 2,
      updatedAt: '2026-11-27T10:05:00.000Z',
      answers: {
        partyAName: {
          value: 'Acme Iberia, S.L.',
          state: 'confirmed',
          provenance: 'user',
          updatedAt: '2026-11-27T10:05:00.000Z',
        },
      },
    };
    repository.save(updated);

    expect(repository.get(created.id)?.revision).toBe(2);
    expect(repository.revisions(created.id).map((revision) => revision.revision)).toEqual([1, 2]);
  });

  it('no guarda un borrador inexistente', () => {
    const repository = new DraftRepository(openDatabase(':memory:'));
    expect(() => repository.save(record())).toThrow(/No existe/);
  });
});
