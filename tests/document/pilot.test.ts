import { describe, expect, it } from 'vitest';
import { renderDocument } from '@/document/render';
import { softwarePilot } from '@/document/templates/software-pilot';
import type { DocumentBlock } from '@/document/types';
import { confirmed, pilotValues } from '../helpers/answers';

function clauseText(blocks: DocumentBlock[], title: string): string {
  const clause = blocks.find((block) => block.type === 'clause' && block.title === title);
  if (clause?.type !== 'clause') throw new Error(`No existe la cláusula ${title}`);
  return JSON.stringify(clause.blocks);
}

describe('acuerdo de piloto', () => {
  it('refleja el precio y el límite de responsabilidad', () => {
    const document = renderDocument(softwarePilot, confirmed(pilotValues));
    expect(clauseText(document.blocks, 'Precio')).toContain('5000');
    expect(clauseText(document.blocks, 'Responsabilidad')).toContain('10.000');
  });

  it('omite el importe cuando el piloto es gratuito', () => {
    const document = renderDocument(softwarePilot, confirmed({ ...pilotValues, fees: 'free' }));
    expect(clauseText(document.blocks, 'Precio')).toContain('no tiene coste');
  });

  it('incluye protección de datos y exclusividad solo cuando se confirman', () => {
    const document = renderDocument(softwarePilot, confirmed(pilotValues));
    expect(clauseText(document.blocks, 'Protección de datos')).toContain('artículo 28');
    expect(clauseText(document.blocks, 'Exclusividad')).toContain('competidores');

    const without = renderDocument(
      softwarePilot,
      confirmed({ ...pilotValues, dataProcessing: false, exclusivity: false }),
    );
    expect(
      without.blocks.some(
        (block) => block.type === 'clause' && block.title === 'Protección de datos',
      ),
    ).toBe(false);
    expect(
      without.blocks.some((block) => block.type === 'clause' && block.title === 'Exclusividad'),
    ).toBe(false);
  });
});
