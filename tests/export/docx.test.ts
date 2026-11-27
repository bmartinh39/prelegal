import { describe, expect, it } from 'vitest';
import { renderDocument } from '@/document/render';
import { mutualNda } from '@/document/templates/mutual-nda';
import { renderDocx } from '@/export/docx';
import { confirmed, mutualNdaValues } from '../helpers/answers';

describe('exportación a DOCX', () => {
  it('genera un archivo Word válido', async () => {
    const document = renderDocument(mutualNda, confirmed(mutualNdaValues));
    const buffer = await renderDocx(document);
    expect(buffer.length).toBeGreaterThan(1000);
    expect(buffer.subarray(0, 2).toString()).toBe('PK');
  });
});
