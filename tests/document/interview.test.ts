import { describe, expect, it } from 'vitest';
import { InterviewEngine } from '@/document/InterviewEngine';
import { mutualNda } from '@/document/templates/mutual-nda';
import { confirmed } from '../helpers/answers';

describe('InterviewEngine', () => {
  it('empieza por la primera pregunta aplicable', () => {
    const engine = new InterviewEngine(mutualNda);
    expect(engine.nextQuestion({})?.key).toBe('partyAName');
  });

  it('salta las preguntas condicionales que no aplican', () => {
    const answers = confirmed({
      partyAName: 'Acme Iberia, S.L.',
      partyACif: 'B12345678',
      partyAAddress: 'Calle Mayor 1, Madrid',
      partyARepresentative: 'Ana García',
      partyBName: 'Beta Ventures, S.A.',
      partyBCif: 'A87654321',
      partyBAddress: 'Passeig de Gràcia 10, Barcelona',
      partyBRepresentative: 'Luis Pérez',
      purpose: 'Evaluar una posible colaboración comercial.',
      effectiveDate: '2026-12-01',
      termType: 'indefinite',
    });

    const engine = new InterviewEngine(mutualNda);
    expect(engine.applicableQuestions(answers).some((question) => question.key === 'termYears')).toBe(
      false,
    );
    expect(engine.nextQuestion(answers)?.key).toBe('confidentialityYears');
  });

  it('calcula el progreso sobre las preguntas aplicables', () => {
    const engine = new InterviewEngine(mutualNda);
    const progress = engine.progress({});
    expect(progress.answered).toBe(0);
    expect(progress.percent).toBe(0);
    expect(progress.total).toBeGreaterThan(0);
  });
});
