import { ClauseSelector } from './ClauseSelector';
import { formatEuro, formatSpanishDate } from './format';
import { InterviewEngine } from './InterviewEngine';
import type { TemplateVersion } from './TemplateVersion';
import type { Answers, ClauseContext, DocumentBlock, RenderedDocument } from './types';

export interface RenderOptions {
  requireComplete?: boolean;
}

export class IncompleteDocumentError extends Error {
  constructor(readonly missing: { key: string; label: string }[]) {
    super(
      `Faltan ${missing.length} respuestas para generar el documento: ${missing
        .map((item) => item.label)
        .join(', ')}.`,
    );
  }
}

export function onlyConfirmed(answers: Answers): Answers {
  return Object.fromEntries(
    Object.entries(answers).filter(([, answer]) => answer.state === 'confirmed'),
  );
}

export function buildClauseContext(template: TemplateVersion, answers: Answers): ClauseContext {
  const value = (key: string) => answers[key]?.value ?? null;

  const text = (key: string): string => {
    const raw = value(key);
    if (typeof raw === 'string' && raw.trim().length > 0) return raw.trim();
    if (typeof raw === 'number') return String(raw);
    if (typeof raw === 'boolean') return raw ? 'Sí' : 'No';
    if (Array.isArray(raw) && raw.length > 0) return raw.join(', ');
    const label = template.question(key)?.label ?? key;
    return `«Pendiente: ${label}»`;
  };

  const date = (key: string): string => {
    const raw = value(key);
    return typeof raw === 'string' && raw.length > 0
      ? formatSpanishDate(raw)
      : `«Pendiente: ${template.question(key)?.label ?? key}»`;
  };

  const money = (key: string): string => {
    const raw = value(key);
    return typeof raw === 'number'
      ? formatEuro(raw)
      : `«Pendiente: ${template.question(key)?.label ?? key}»`;
  };

  return {
    answers,
    value,
    text,
    number: (key) => {
      const raw = value(key);
      return typeof raw === 'number' ? raw : 0;
    },
    boolean: (key) => value(key) === true,
    date,
    money,
    question: (key) => template.question(key),
    formatDate: formatSpanishDate,
    formatMoney: formatEuro,
  };
}

export function renderDocument(
  template: TemplateVersion,
  answers: Answers,
  options: RenderOptions = {},
): RenderedDocument {
  template.assertGeneratable();

  const confirmed = onlyConfirmed(answers);
  const missing = new InterviewEngine(template).missingQuestions(confirmed);

  if (options.requireComplete && missing.length > 0) {
    throw new IncompleteDocumentError(
      missing.map((question) => ({
        key: question.key,
        label: question.label,
      })),
    );
  }

  const context = buildClauseContext(template, confirmed);
  const selected = new ClauseSelector(template).select(confirmed);

  const blocks: DocumentBlock[] = selected.map((clause, index) => ({
    type: 'clause' as const,
    number: String(index + 1),
    title: clause.title,
    blocks: clause.render(context),
  }));

  const signatures = template.signatureParties(context);
  if (signatures.length > 0) {
    blocks.push({ type: 'signatures', parties: signatures });
  }

  return {
    title: template.metadata.title,
    subtitle: `Plantilla v${template.version} · Documento generado a partir de las respuestas confirmadas`,
    blocks,
    incomplete: missing.length > 0,
    missing: missing.map((question) => ({ key: question.key, label: question.label })),
    legalReview: template.metadata.legalReview,
  };
}
