import type { Answers, AnswerValue, Question } from '@/document/types';
import { isValidIsoDate, validateAnswer } from '@/document/validation';
import { normalizeText } from '@/lib/text';

export interface Interpretation {
  value: AnswerValue;
  confidence: 'high' | 'low';
  provenance: 'user' | 'ai';
}

const MONTHS: Record<string, number> = {
  enero: 1,
  febrero: 2,
  marzo: 3,
  abril: 4,
  mayo: 5,
  junio: 6,
  julio: 7,
  agosto: 8,
  septiembre: 9,
  setiembre: 9,
  octubre: 10,
  noviembre: 11,
  diciembre: 12,
};

function toIsoDate(year: number, month: number, day: number): string | null {
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const iso = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  return isValidIsoDate(iso) ? iso : null;
}

export function parseSpanishDate(input: string): string | null {
  const text = normalizeText(input).replace(/\./g, '');

  const iso = text.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (iso) return toIsoDate(Number(iso[1]), Number(iso[2]), Number(iso[3]));

  const numeric = text.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (numeric) return toIsoDate(Number(numeric[3]), Number(numeric[2]), Number(numeric[1]));

  const long = text.match(/^(\d{1,2})\s+de\s+([a-z]+)\s+de\s+(\d{4})$/);
  if (long) {
    const month = MONTHS[long[2]];
    if (month) return toIsoDate(Number(long[3]), month, Number(long[1]));
  }

  return null;
}

export function parseAmount(input: string): number | null {
  const cleaned = input.replace(/[€$\s]/g, '');
  if (!cleaned) return null;
  const normalized = cleaned.includes(',')
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned.replace(/\.(?=\d{3}\b)/g, '');
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

function cleanText(input: string): string {
  return input
    .trim()
    .replace(/^[«"“']+/, '')
    .replace(/[»"”']+$/, '')
    .trim();
}

function interpretDeterministically(question: Question, text: string): Interpretation | null {
  const normalized = normalizeText(text);

  switch (question.type) {
    case 'boolean': {
      if (/^(si|yes|correcto|confirmo|vale|ok|de acuerdo|claro)\b/.test(normalized)) {
        return { value: true, confidence: 'high', provenance: 'user' };
      }
      if (/^(no|nop|incorrecto|corrige|corregir)\b/.test(normalized)) {
        return { value: false, confidence: 'high', provenance: 'user' };
      }
      return null;
    }
    case 'choice': {
      const options = question.options ?? [];
      const exact = options.find(
        (option) =>
          normalizeText(option.value) === normalized || normalizeText(option.label) === normalized,
      );
      if (exact) return { value: exact.value, confidence: 'high', provenance: 'user' };

      if (normalized.length >= 3) {
        const partial = options.find((option) => {
          const label = normalizeText(option.label);
          return label.includes(normalized) || normalized.includes(label);
        });
        if (partial) return { value: partial.value, confidence: 'low', provenance: 'user' };
      }
      return null;
    }
    case 'date': {
      const value = parseSpanishDate(text);
      return value ? { value, confidence: 'high', provenance: 'user' } : null;
    }
    case 'money':
    case 'number': {
      const value = parseAmount(text);
      return value === null ? null : { value, confidence: 'high', provenance: 'user' };
    }
    case 'list': {
      const items = text
        .split(/[\n;,]+/)
        .map((item) => item.trim())
        .filter(Boolean);
      return items.length > 0 ? { value: items, confidence: 'high', provenance: 'user' } : null;
    }
    default: {
      const value = cleanText(text);
      if (!value) return null;
      const minimum = question.type === 'longtext' ? 10 : 1;
      return {
        value,
        confidence: value.length >= minimum ? 'high' : 'low',
        provenance: 'user',
      };
    }
  }
}

export function isLlmConfigured(): boolean {
  return Boolean(process.env.LLM_BASE_URL?.trim() && process.env.LLM_MODEL?.trim());
}

function coerceValue(question: Question, value: unknown): AnswerValue | null {
  switch (question.type) {
    case 'boolean':
      return typeof value === 'boolean' ? value : null;
    case 'number':
    case 'money':
      return typeof value === 'number' && Number.isFinite(value) ? value : null;
    case 'list':
      return Array.isArray(value) && value.every((item) => typeof item === 'string') ? value : null;
    case 'choice':
      return typeof value === 'string' &&
        question.options?.some((option) => option.value === value)
        ? value
        : null;
    default:
      return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null;
  }
}

async function interpretWithModel(
  question: Question,
  text: string,
  answers: Answers,
): Promise<Interpretation | null> {
  const baseUrl = process.env.LLM_BASE_URL?.trim();
  const model = process.env.LLM_MODEL?.trim();
  const apiKey = process.env.LLM_API_KEY?.trim();
  if (!baseUrl || !model) return null;

  const endpoint = baseUrl.endsWith('/chat/completions')
    ? baseUrl
    : `${baseUrl.replace(/\/+$/, '')}/chat/completions`;

  const typeHint = (() => {
    switch (question.type) {
      case 'boolean':
        return 'boolean (true o false)';
      case 'number':
      case 'money':
        return 'number (sin símbolo de moneda)';
      case 'date':
        return 'string en formato YYYY-MM-DD';
      case 'list':
        return 'array de strings';
      case 'choice':
        return `string, uno de estos valores: ${question.options?.map((option) => option.value).join(', ')}`;
      default:
        return 'string';
    }
  })();

  const system = [
    'Eres un extractor de respuestas para un cuestionario jurídico.',
    'No redactes cláusulas ni des asesoramiento legal.',
    'Devuelve únicamente un objeto JSON con la forma {"value": <valor>, "confidence": "high" | "low"}.',
    'Si no puedes determinarlo con seguridad, devuelve {"value": null, "confidence": "low"}.',
    `El valor debe ser de tipo ${typeHint}.`,
  ].join(' ');

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
      },
      body: JSON.stringify({
        model,
        temperature: 0,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: system },
          {
            role: 'user',
            content: JSON.stringify({
              question: question.prompt,
              type: question.type,
              options: question.options ?? [],
              answer: text,
            }),
          },
        ],
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) return null;

    const data = (await response.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content;
    if (!content) return null;

    const parsed = JSON.parse(content) as { value?: unknown; confidence?: unknown };
    const value = coerceValue(question, parsed.value);
    if (value === null) return null;
    if (validateAnswer(question, value, answers)) return null;

    return {
      value,
      confidence: parsed.confidence === 'high' ? 'high' : 'low',
      provenance: 'ai',
    };
  } catch {
    return null;
  }
}

export async function interpretAnswer(
  question: Question,
  text: string,
  answers: Answers,
): Promise<Interpretation | null> {
  const deterministic = interpretDeterministically(question, text);
  if (deterministic) return deterministic;
  return interpretWithModel(question, text, answers);
}
