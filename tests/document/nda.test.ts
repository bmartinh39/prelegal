import { describe, expect, it } from 'vitest';
import { renderDocument } from '@/document/render';
import { mutualNda } from '@/document/templates/mutual-nda';
import { unilateralNda } from '@/document/templates/unilateral-nda';
import type { DocumentBlock } from '@/document/types';
import { confirmed, mutualNdaValues } from '../helpers/answers';

function clauseTitles(blocks: DocumentBlock[]): string[] {
  return blocks.filter((block) => block.type === 'clause').map((block) => block.title);
}

function clauseText(blocks: DocumentBlock[], title: string): string {
  const clause = blocks.find((block) => block.type === 'clause' && block.title === title);
  if (clause?.type !== 'clause') throw new Error(`No existe la cláusula ${title}`);
  return JSON.stringify(clause.blocks);
}

describe('NDA mutuo', () => {
  it('incluye las cláusulas opcionales solo cuando se confirman', () => {
    const withOptions = renderDocument(
      mutualNda,
      confirmed({ ...mutualNdaValues, includeIP: true, includeNonSolicitation: true }),
    );
    expect(clauseTitles(withOptions.blocks)).toContain('Propiedad intelectual');
    expect(clauseTitles(withOptions.blocks)).toContain('No captación');

    const withoutOptions = renderDocument(
      mutualNda,
      confirmed({ ...mutualNdaValues, includeIP: false, includeNonSolicitation: false }),
    );
    expect(clauseTitles(withoutOptions.blocks)).not.toContain('Propiedad intelectual');
    expect(clauseTitles(withoutOptions.blocks)).not.toContain('No captación');
  });

  it('adapta el plazo fijo y la supervivencia de la confidencialidad', () => {
    const document = renderDocument(mutualNda, confirmed(mutualNdaValues));
    const term = clauseText(document.blocks, 'Plazo');
    expect(term).toContain('3 años');
    expect(term).toContain('cinco (5) años');

    const oneYear = renderDocument(mutualNda, confirmed({ ...mutualNdaValues, termYears: 1 }));
    expect(clauseText(oneYear.blocks, 'Plazo')).toContain('duración de 1 año.');
  });

  it('adapta el plazo indefinido', () => {
    const document = renderDocument(
      mutualNda,
      confirmed({ ...mutualNdaValues, termType: 'indefinite' }),
    );
    expect(clauseText(document.blocks, 'Plazo')).toContain('duración indefinida');
  });

  it('no renderiza respuestas propuestas', () => {
    const answers = confirmed(mutualNdaValues);
    answers.partyAName = { ...answers.partyAName, state: 'proposed' };
    const document = renderDocument(mutualNda, answers);
    expect(clauseText(document.blocks, 'Partes')).toContain(
      '«Pendiente: Denominación de la Parte A»',
    );
    expect(document.incomplete).toBe(true);
  });

  it('exige completitud al generar la versión final', () => {
    expect(() => renderDocument(mutualNda, confirmed({}), { requireComplete: true })).toThrow(
      /Faltan/,
    );
  });
});

describe('NDA unilateral', () => {
  it('usa la redacción de parte divulgadora y receptora', () => {
    const document = renderDocument(
      unilateralNda,
      confirmed({ ...mutualNdaValues, includeIP: false, includeNonSolicitation: false }),
    );
    expect(clauseText(document.blocks, 'Partes')).toContain('Parte Divulgadora');
    expect(clauseText(document.blocks, 'Obligaciones de confidencialidad')).toContain(
      'La Parte Receptora se obliga',
    );
  });
});
