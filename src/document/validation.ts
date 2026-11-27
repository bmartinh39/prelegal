import type { Answer, Answers, AnswerValue, Question } from './types';

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isValidIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function isPresent(value: AnswerValue | undefined): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value))
    return value.length > 0 && value.every((item) => item.trim().length > 0);
  return true;
}

export function isAnswered(answer: Answer | undefined): boolean {
  return answer?.state === 'confirmed' && isPresent(answer.value);
}

export function validateAnswer(
  question: Question,
  value: AnswerValue,
  answers: Answers,
): string | null {
  if (!isPresent(value)) {
    return 'La respuesta no puede estar vacía.';
  }

  switch (question.type) {
    case 'text': {
      if (typeof value !== 'string') return 'Introduce un texto.';
      if (value.trim().length > 300) return 'El texto no puede superar los 300 caracteres.';
      break;
    }
    case 'longtext': {
      if (typeof value !== 'string') return 'Introduce un texto.';
      if (value.trim().length > 5000) return 'El texto no puede superar los 5.000 caracteres.';
      break;
    }
    case 'date': {
      if (typeof value !== 'string' || !isValidIsoDate(value)) {
        return 'Introduce una fecha válida.';
      }
      break;
    }
    case 'money':
    case 'number': {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        return 'Introduce un número válido.';
      }
      if (value < 0) return 'El número no puede ser negativo.';
      break;
    }
    case 'boolean': {
      if (typeof value !== 'boolean') return 'Selecciona sí o no.';
      break;
    }
    case 'choice': {
      if (
        typeof value !== 'string' ||
        !question.options?.some((option) => option.value === value)
      ) {
        return 'Selecciona una de las opciones disponibles.';
      }
      break;
    }
    case 'list': {
      if (!Array.isArray(value)) return 'Introduce una lista de elementos.';
      if (value.length > 50) return 'La lista no puede superar los 50 elementos.';
      if (value.some((item) => typeof item !== 'string' || item.trim().length > 500)) {
        return 'Cada elemento debe ser un texto de menos de 500 caracteres.';
      }
      break;
    }
  }

  return question.validate?.(value, answers) ?? null;
}
