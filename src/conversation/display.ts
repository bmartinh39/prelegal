import { formatEuro, formatSpanishDate } from '@/document/format';
import type { AnswerValue, Question } from '@/document/types';

export function displayAnswer(question: Question, value: AnswerValue): string {
  if (value === null) return 'Sin respuesta';

  switch (question.type) {
    case 'boolean':
      return value === true ? 'Sí' : 'No';
    case 'choice':
      return question.options?.find((option) => option.value === value)?.label ?? String(value);
    case 'date':
      return typeof value === 'string' ? formatSpanishDate(value) : String(value);
    case 'money':
      return typeof value === 'number' ? formatEuro(value) : String(value);
    case 'list':
      return Array.isArray(value) ? value.join(', ') : String(value);
    default:
      return String(value);
  }
}
