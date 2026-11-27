import { describe, expect, it } from 'vitest';
import { renderDocument } from '@/document/render';
import { dpa } from '@/document/templates/dpa';
import type { DocumentBlock } from '@/document/types';
import { confirmed, dpaValues } from '../helpers/answers';

function titles(blocks: DocumentBlock[]): string[] {
  return blocks.filter((block) => block.type === 'clause').map((block) => block.title);
}

function blockFor(blocks: DocumentBlock[], title: string): DocumentBlock | undefined {
  return blocks.find((block) => block.type === 'clause' && block.title === title);
}

describe('DPA (art. 28 RGPD)', () => {
  it('incluye las cláusulas obligatorias del artículo 28', () => {
    const document = renderDocument(dpa, confirmed(dpaValues));
    const clauseTitles = titles(document.blocks);
    expect(clauseTitles).toEqual(
      expect.arrayContaining([
        'Partes y roles',
        'Instrucciones del responsable',
        'Confidencialidad',
        'Seguridad',
        'Asistencia al responsable',
        'Violaciones de seguridad',
        'Auditoría',
        'Devolución o supresión',
      ]),
    );
  });

  it('incluye subencargados y transferencias solo cuando se confirman', () => {
    const withThem = renderDocument(dpa, confirmed(dpaValues));
    expect(titles(withThem.blocks)).toContain('Subencargados');
    expect(titles(withThem.blocks)).toContain('Transferencias internacionales');

    const withoutThem = renderDocument(
      dpa,
      confirmed({
        ...dpaValues,
        hasSubprocessors: false,
        internationalTransfers: false,
      }),
    );
    expect(titles(withoutThem.blocks)).not.toContain('Subencargados');
    expect(titles(withoutThem.blocks)).not.toContain('Transferencias internacionales');
  });

  it('incorpora el anexo I con los detalles del tratamiento', () => {
    const document = renderDocument(dpa, confirmed(dpaValues));
    const annex = blockFor(document.blocks, 'Anexo I — Detalles del tratamiento');
    expect(annex?.type).toBe('clause');
    if (annex?.type !== 'clause') return;
    const table = annex.blocks.find((block) => block.type === 'table');
    expect(table?.type).toBe('table');
    if (table?.type !== 'table') return;
    expect(table.rows.some((row) => row[0] === 'Subencargados')).toBe(true);
    expect(table.rows.some((row) => row[1].includes('Estados Unidos'))).toBe(true);
  });
});
