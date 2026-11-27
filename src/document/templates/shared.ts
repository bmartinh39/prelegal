import type { Answers, AnswerValue, ClauseContext } from '../types';

export function requiredText(min = 2, max = 300) {
  return (value: AnswerValue): string | null => {
    if (typeof value !== 'string') return 'Introduce un texto.';
    const length = value.trim().length;
    if (length < min) return `El texto debe tener al menos ${min} caracteres.`;
    if (length > max) return `El texto no puede superar los ${max} caracteres.`;
    return null;
  };
}

export function requiredLongText(min = 10, max = 5000) {
  return requiredText(min, max);
}

export function cifValidator(value: AnswerValue): string | null {
  if (typeof value !== 'string') return 'Introduce un CIF o NIF.';
  if (!/^[A-Za-z0-9-]{5,15}$/.test(value.trim())) {
    return 'Introduce un CIF/NIF válido (letras, números y guiones).';
  }
  return null;
}

export function integerBetween(min: number, max: number, label: string) {
  return (value: AnswerValue): string | null => {
    if (typeof value !== 'number' || !Number.isInteger(value)) {
      return `Introduce un número entero de ${label}.`;
    }
    if (value < min || value > max) {
      return `El valor debe estar entre ${min} y ${max}.`;
    }
    return null;
  };
}

export function moneyAtLeast(min: number) {
  return (value: AnswerValue): string | null => {
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      return 'Introduce un importe válido.';
    }
    if (value < min) return `El importe debe ser igual o superior a ${min} €.`;
    return null;
  };
}

export function dateAfter(otherKey: string, message: string) {
  return (value: AnswerValue, answers: Answers): string | null => {
    const other = answers[otherKey]?.value;
    if (typeof value === 'string' && typeof other === 'string' && value <= other) {
      return message;
    }
    return null;
  };
}

/** "1 año" / "3 años"; the pending placeholder while the answer is missing. */
export function quantity(ctx: ClauseContext, key: string, singular: string, plural: string) {
  const value = ctx.value(key);
  if (typeof value !== 'number') return ctx.text(key);
  return `${value} ${value === 1 ? singular : plural}`;
}

export function splitList(value: string): string[] {
  return value
    .split(/[\n;,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}
