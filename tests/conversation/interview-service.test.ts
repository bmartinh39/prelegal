import { describe, expect, it } from 'vitest';
import { InterviewService } from '@/conversation/InterviewService';
import { Draft } from '@/document/Draft';
import { mutualNda } from '@/document/templates/mutual-nda';
import type { AnswerValue } from '@/document/types';
import { confirmed, mutualNdaValues } from '../helpers/answers';

const now = '2026-11-27T10:00:00.000Z';

function start() {
  const draft = Draft.create('draft-1', mutualNda, now);
  return InterviewService.start(draft, now);
}

function format(value: AnswerValue): string {
  if (typeof value === 'boolean') return value ? 'sí' : 'no';
  return String(value);
}

describe('InterviewService', () => {
  it('pide confirmación antes de fijar un dato crítico', async () => {
    const { draft, conversation } = start();
    const result = await new InterviewService(draft, conversation).receiveText('Acme Iberia, S.L.');

    expect(result.draft.answers.partyAName).toBeUndefined();
    expect(result.conversation.pendingConfirmation).toMatchObject({
      key: 'partyAName',
      value: 'Acme Iberia, S.L.',
    });
    expect(result.conversation.messages.at(-1)?.kind).toBe('confirmation');
  });

  it('confirma con «sí» y avanza a la siguiente pregunta', async () => {
    const { draft, conversation } = start();
    const proposed = await new InterviewService(draft, conversation).receiveText(
      'Acme Iberia, S.L.',
    );
    const confirmedResult = await new InterviewService(
      proposed.draft,
      proposed.conversation,
    ).receiveText('sí');

    expect(confirmedResult.draft.answers.partyAName.state).toBe('confirmed');
    expect(confirmedResult.draft.nextQuestion?.key).toBe('partyACif');
    expect(confirmedResult.conversation.pendingConfirmation).toBeNull();
  });

  it('descarta la propuesta con «no» y vuelve a preguntar', async () => {
    const { draft, conversation } = start();
    const proposed = await new InterviewService(draft, conversation).receiveText(
      'Acme Iberia, S.L.',
    );
    const rejected = await new InterviewService(proposed.draft, proposed.conversation).receiveText(
      'no',
    );

    expect(rejected.draft.answers.partyAName).toBeUndefined();
    expect(rejected.conversation.messages.at(-1)?.kind).toBe('clarification');
  });

  it('pide aclaración si no puede interpretar una fecha', async () => {
    const draft = Draft.fromSnapshot(mutualNda, {
      id: 'draft-2',
      templateId: 'mutual-nda',
      templateVersion: mutualNda.version,
      answers: confirmed({
        partyAName: 'Acme Iberia, S.L.',
        partyACif: 'B12345678',
        partyAAddress: 'Calle Mayor 1, Madrid',
        partyARepresentative: 'Ana García',
        partyBName: 'Beta Ventures, S.A.',
        partyBCif: 'A87654321',
        partyBAddress: 'Passeig de Gràcia 10, Barcelona',
        partyBRepresentative: 'Luis Pérez',
        purpose: 'Evaluar una posible colaboración comercial.',
      }),
      revision: 1,
      createdAt: now,
      updatedAt: now,
    });
    const conversation = InterviewService.start(draft, now).conversation;
    const result = await new InterviewService(draft, conversation).receiveText(
      'mañana por la tarde',
    );

    expect(result.draft.nextQuestion?.key).toBe('effectiveDate');
    expect(result.conversation.messages.at(-1)?.kind).toBe('clarification');
  });

  it('completa el cuestionario de principio a fin', async () => {
    let { draft, conversation } = start();

    for (let step = 0; step < 60 && !draft.isComplete; step += 1) {
      const question = draft.nextQuestion;
      if (!question) break;
      const value = mutualNdaValues[question.key];
      const result = await new InterviewService(draft, conversation).receiveText(format(value));
      draft = result.draft;
      conversation = result.conversation;

      if (conversation.pendingConfirmation) {
        const confirmedResult = await new InterviewService(draft, conversation).receiveText('sí');
        draft = confirmedResult.draft;
        conversation = confirmedResult.conversation;
      }
    }

    expect(draft.isComplete).toBe(true);
    expect(conversation.messages.at(-1)?.kind).toBe('completion');
    const document = draft.render({ requireComplete: true });
    expect(document.incomplete).toBe(false);
    expect(JSON.stringify(document.blocks)).toContain('Acme Iberia, S.L.');
  });
});

describe('InterviewService · cambios y ambigüedad', () => {
  function completeDraft() {
    return Draft.fromSnapshot(mutualNda, {
      id: 'draft-3',
      templateId: 'mutual-nda',
      templateVersion: mutualNda.version,
      answers: confirmed(mutualNdaValues),
      revision: 1,
      createdAt: now,
      updatedAt: now,
    });
  }

  it('cambia una respuesta anterior tras confirmarla', async () => {
    const draft = completeDraft();
    const conversation = InterviewService.start(draft, now).conversation;
    const proposed = await new InterviewService(draft, conversation).receiveText(
      'Gamma Labs, S.L.',
      'partyBName',
    );
    expect(proposed.draft.answers.partyBName.value).toBe('Beta Ventures, S.A.');

    const result = await new InterviewService(proposed.draft, proposed.conversation).receiveText(
      'sí',
    );
    expect(result.draft.answers.partyBName.value).toBe('Gamma Labs, S.L.');
    expect(result.conversation.messages.at(-2)?.kind).toBe('update');
    expect(result.conversation.messages.at(-1)?.kind).toBe('completion');
  });

  it('mantiene el valor anterior si se rechaza el cambio propuesto', async () => {
    const draft = completeDraft();
    const conversation = InterviewService.start(draft, now).conversation;
    const proposed = await new InterviewService(draft, conversation).receiveText(
      'Gamma Labs, S.L.',
      'partyBName',
    );
    const result = await new InterviewService(proposed.draft, proposed.conversation).receiveText(
      'no',
    );

    expect(result.draft.answers.partyBName.value).toBe('Beta Ventures, S.A.');
    expect(result.conversation.pendingConfirmation).toBeNull();
    // The follow-up stays on the edited answer so the user can type the right value.
    expect(result.conversation.messages.at(-1)).toMatchObject({
      kind: 'clarification',
      questionKey: 'partyBName',
    });
  });

  it('retira y vuelve a preguntar las respuestas que dependían del cambio', () => {
    const draft = completeDraft();
    const conversation = InterviewService.start(draft, now).conversation;
    const indefinite = new InterviewService(draft, conversation).receiveAnswer(
      'termType',
      'indefinite',
    );
    expect(indefinite.draft.answers.termYears).toBeUndefined();

    const fixed = new InterviewService(indefinite.draft, indefinite.conversation).receiveAnswer(
      'termType',
      'fixed',
    );
    expect(fixed.draft.nextQuestion?.key).toBe('termYears');
    expect(fixed.conversation.messages.at(-1)?.questionKey).toBe('termYears');
  });

  it('pide confirmación cuando la interpretación es dudosa', async () => {
    const draft = completeDraft().remove('returnOrDestroy', now);
    const conversation = InterviewService.start(draft, now).conversation;
    expect(draft.nextQuestion?.key).toBe('returnOrDestroy');

    const result = await new InterviewService(draft, conversation).receiveText('destruir');
    expect(result.draft.answers.returnOrDestroy).toBeUndefined();
    expect(result.conversation.pendingConfirmation?.key).toBe('returnOrDestroy');
    expect(result.conversation.messages.at(-1)?.text).toMatch(/No estoy seguro/);
  });
});
