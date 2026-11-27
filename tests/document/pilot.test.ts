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

  it('exige el encargo del artículo 28 antes de tratar datos personales', () => {
    const withData = renderDocument(softwarePilot, confirmed(pilotValues));
    const clause = clauseText(withData.blocks, 'Protección de datos');
    expect(clause).toContain('artículo 28');
    expect(clause).toContain('Antes de que el Proveedor acceda');

    const withoutData = renderDocument(
      softwarePilot,
      confirmed({ ...pilotValues, dataProcessing: false }),
    );
    expect(clauseText(withoutData.blocks, 'Protección de datos')).toContain(
      'datos ficticios o anonimizados',
    );
  });

  it('no presupone la respuesta sobre datos personales mientras falta', () => {
    const { dataProcessing: _omitted, ...rest } = pilotValues;
    const document = renderDocument(softwarePilot, confirmed(rest));
    const clause = clauseText(document.blocks, 'Protección de datos');
    expect(clause).toContain('Pendiente');
    expect(clause).not.toContain('datos ficticios o anonimizados');
  });

  it('incluye exclusividad solo cuando se confirma', () => {
    const document = renderDocument(softwarePilot, confirmed(pilotValues));
    expect(clauseText(document.blocks, 'Exclusividad')).toContain('competidores');

    const without = renderDocument(
      softwarePilot,
      confirmed({ ...pilotValues, exclusivity: false }),
    );
    expect(
      without.blocks.some((block) => block.type === 'clause' && block.title === 'Exclusividad'),
    ).toBe(false);
  });

  it('rechaza limitar la responsabilidad a lo abonado en un piloto gratuito', () => {
    const question = softwarePilot.question('liabilityCap');
    const answers = confirmed({ ...pilotValues, fees: 'free' });
    expect(question?.validate?.('fees-paid', answers)).toMatch(/gratuito/);
    expect(question?.validate?.('amount', answers)).toBeNull();
  });
});
