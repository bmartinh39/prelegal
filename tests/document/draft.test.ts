import { describe, expect, it } from 'vitest';
import { AnswerValidationError, Draft } from '@/document/Draft';
import { mutualNda } from '@/document/templates/mutual-nda';
import { confirmed, mutualNdaValues } from '../helpers/answers';

const now = '2026-11-27T10:00:00.000Z';

describe('Draft', () => {
  it('no considera respondida una respuesta propuesta', () => {
    const draft = Draft.create('draft-1', mutualNda, now);
    const proposed = draft.answer('partyAName', 'Acme Iberia, S.L.', {
      state: 'proposed',
      now,
    });

    expect(proposed.nextQuestion?.key).toBe('partyAName');
    const confirmedDraft = proposed.confirm('partyAName', now);
    expect(confirmedDraft.nextQuestion?.key).toBe('partyACif');
    expect(confirmedDraft.revision).toBe(3);
  });

  it('rechaza valores que no encajan con la pregunta', () => {
    const draft = Draft.create('draft-1', mutualNda, now);
    expect(() => draft.answer('termType', 'otro')).toThrow(AnswerValidationError);
    expect(() => draft.answer('partyAName', '')).toThrow(AnswerValidationError);
  });

  it('rechaza respuestas a preguntas condicionales que no aplican', () => {
    const draft = Draft.create('draft-1', mutualNda, now);
    expect(() => draft.answer('termYears', 3)).toThrow(AnswerValidationError);
  });

  it('reconstruye el borrador desde su instantánea', () => {
    const draft = Draft.create('draft-1', mutualNda, now);
    const snapshot = { ...draft.toSnapshot(), answers: confirmed(mutualNdaValues) };
    const rebuilt = Draft.fromSnapshot(mutualNda, snapshot);
    expect(rebuilt.answers.partyAName.value).toBe('Acme Iberia, S.L.');
    expect(rebuilt.id).toBe('draft-1');
  });

  it('detecta una plantilla distinta al reconstruir', () => {
    const draft = Draft.create('draft-1', mutualNda, now);
    expect(() =>
      Draft.fromSnapshot(mutualNda, { ...draft.toSnapshot(), templateVersion: '9.9.9' }),
    ).toThrow(/otra versión/);
  });
});
