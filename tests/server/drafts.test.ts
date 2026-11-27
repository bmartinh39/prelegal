import { describe, expect, it } from 'vitest';
import { openDatabase } from '@/db/database';
import { DraftRepository } from '@/db/drafts';
import { DraftService } from '@/server/drafts';

function service() {
  return new DraftService(new DraftRepository(openDatabase(':memory:')));
}

describe('DraftService', () => {
  it('crea un borrador con la primera pregunta', () => {
    const drafts = service();
    const view = drafts.create('mutual-nda');
    expect(view.question?.key).toBe('partyAName');
    expect(view.conversation.messages.at(-1)?.kind).toBe('question');
    expect(view.document.blocks.length).toBeGreaterThan(0);
  });

  it('actualiza el borrador a través del chat', async () => {
    const drafts = service();
    const created = drafts.create('mutual-nda');
    const proposed = await drafts.sendMessage(created.draft.id, 'Acme Iberia, S.L.');
    expect(proposed?.confirmation?.key).toBe('partyAName');

    const confirmed = await drafts.sendMessage(created.draft.id, 'sí');
    expect(confirmed?.answers.partyAName.state).toBe('confirmed');
    expect(confirmed?.question?.key).toBe('partyACif');
  });

  it('persiste y recupera el borrador', () => {
    const drafts = service();
    const created = drafts.create('dpa');
    const loaded = drafts.get(created.draft.id);
    expect(loaded?.template.id).toBe('dpa');
    expect(drafts.list()).toHaveLength(1);
  });
});
