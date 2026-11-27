import { describe, expect, it } from 'vitest';
import { auditTemplateProvenance } from '@/document/provenance';
import { listTemplates } from '@/document/templates/registry';

describe('procedencia de plantillas', () => {
  it('todas las plantillas publicadas declaran fuente, condiciones y revisión', () => {
    expect(auditTemplateProvenance(listTemplates())).toEqual([]);
  });

  it('una plantilla aprobada sin revisor se detecta', () => {
    const template = listTemplates()[0];
    const broken = Object.create(template) as typeof template;
    Object.defineProperty(broken, 'metadata', {
      value: {
        ...template.metadata,
        legalReview: { status: 'approved' },
      },
    });

    const issues = auditTemplateProvenance([broken]);
    expect(issues.some((issue) => issue.message.includes('revisor'))).toBe(true);
    expect(issues.some((issue) => issue.message.includes('fecha de revisión'))).toBe(true);
  });
});
