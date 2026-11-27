import { describe, expect, it } from 'vitest';
import { openDatabase } from '@/db/database';
import { DraftRepository } from '@/db/drafts';
import { mutualNda } from '@/document/templates/mutual-nda';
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

describe('DraftService · vista para el cliente', () => {
  it('devuelve una vista serializable sin funciones', async () => {
    const drafts = service();
    const created = drafts.create('software-pilot');
    // Server components can only pass plain data to the client workspace.
    expect(() => structuredClone(created)).not.toThrow();

    await drafts.sendMessage(created.draft.id, 'Acme Software, S.L.');
    const view = await drafts.sendMessage(created.draft.id, 'sí');
    expect(() => structuredClone(view)).not.toThrow();
    expect(view?.answered.map((item) => item.question.key)).toEqual(['providerName']);
  });
});

describe('DraftService · versiones de plantilla', () => {
  it('actualiza un borrador de una versión anterior conservando sus respuestas', async () => {
    const database = openDatabase(':memory:');
    const drafts = new DraftService(new DraftRepository(database));
    const created = drafts.create('mutual-nda');
    await drafts.sendMessage(created.draft.id, 'Acme Iberia, S.L.');
    await drafts.sendMessage(created.draft.id, 'sí');
    database
      .prepare('UPDATE drafts SET template_version = ? WHERE id = ?')
      .run('0.9.0', created.draft.id);

    const view = drafts.get(created.draft.id);

    expect(view?.draft.templateVersion).toBe(mutualNda.version);
    expect(view?.answers.partyAName.value).toBe('Acme Iberia, S.L.');
    expect(view?.conversation.messages.at(-2)?.text).toMatch(/v0\.9\.0/);
  });

  it('no aplica un mensaje enviado contra la versión anterior', async () => {
    const database = openDatabase(':memory:');
    const drafts = new DraftService(new DraftRepository(database));
    const created = drafts.create('mutual-nda');
    await drafts.sendMessage(created.draft.id, 'Acme Iberia, S.L.');
    database
      .prepare('UPDATE drafts SET template_version = ? WHERE id = ?')
      .run('0.9.0', created.draft.id);

    const view = await drafts.sendMessage(created.draft.id, 'sí');

    expect(view?.answers.partyAName).toBeUndefined();
    expect(view?.question?.key).toBe('partyAName');
  });

  it('rechaza un borrador de una versión más reciente que la disponible', () => {
    const database = openDatabase(':memory:');
    const drafts = new DraftService(new DraftRepository(database));
    const created = drafts.create('mutual-nda');
    database
      .prepare('UPDATE drafts SET template_version = ? WHERE id = ?')
      .run('99.0.0', created.draft.id);

    expect(() => drafts.get(created.draft.id)).toThrow(/más reciente/);
  });
});
