import type { TemplateVersion } from './TemplateVersion';

export interface ProvenanceIssue {
  templateId: string;
  message: string;
}

export function auditTemplateProvenance(templates: readonly TemplateVersion[]): ProvenanceIssue[] {
  const issues: ProvenanceIssue[] = [];

  for (const template of templates) {
    const { id, version, source, legalReview } = template.metadata;
    const { questions, clauses } = template;
    const prefix = `${id}@${version}`;

    if (!version.trim()) {
      issues.push({ templateId: id, message: `${prefix}: falta la versión de la plantilla.` });
    }
    if (!source.reference.trim()) {
      issues.push({ templateId: id, message: `${prefix}: falta la referencia de la fuente.` });
    }
    if (!source.reuseTerms.trim()) {
      issues.push({
        templateId: id,
        message: `${prefix}: faltan las condiciones de reutilización.`,
      });
    }
    if (legalReview.status === 'approved') {
      if (!legalReview.reviewer?.trim()) {
        issues.push({
          templateId: id,
          message: `${prefix}: una plantilla aprobada debe indicar el revisor.`,
        });
      }
      if (!legalReview.reviewedAt) {
        issues.push({
          templateId: id,
          message: `${prefix}: una plantilla aprobada debe indicar la fecha de revisión.`,
        });
      }
    }

    if (questions.length === 0) {
      issues.push({ templateId: id, message: `${prefix}: no tiene preguntas.` });
    }
    if (clauses.length === 0) {
      issues.push({ templateId: id, message: `${prefix}: no tiene cláusulas.` });
    }

    const questionKeys = new Set<string>();
    for (const question of questions) {
      if (questionKeys.has(question.key)) {
        issues.push({
          templateId: id,
          message: `${prefix}: pregunta duplicada «${question.key}».`,
        });
      }
      questionKeys.add(question.key);
    }

    const clauseKeys = new Set<string>();
    for (const clause of clauses) {
      if (clauseKeys.has(clause.key)) {
        issues.push({
          templateId: id,
          message: `${prefix}: cláusula duplicada «${clause.key}».`,
        });
      }
      clauseKeys.add(clause.key);
    }
  }

  return issues;
}
