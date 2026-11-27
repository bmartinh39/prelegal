'use client';

import { Pencil } from 'lucide-react';
import type { AnsweredQuestion } from '@/server/drafts';

interface AnswersPanelProps {
  answered: AnsweredQuestion[];
  disabled: boolean;
  onEdit: (item: AnsweredQuestion) => void;
}

export function AnswersPanel({ answered, disabled, onEdit }: AnswersPanelProps) {
  if (answered.length === 0) {
    return <p className="text-sm text-stone-500">Todavía no hay respuestas confirmadas.</p>;
  }

  const sections = new Map<string, AnsweredQuestion[]>();
  for (const item of answered) {
    sections.set(item.question.section, [...(sections.get(item.question.section) ?? []), item]);
  }

  return (
    <section className="space-y-5" aria-label="Respuestas confirmadas">
      {[...sections].map(([section, items]) => (
        <div key={section}>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
            {section}
          </p>
          <ul className="mt-2 divide-y divide-stone-100 rounded-xl border border-stone-200">
            {items.map((item) => (
              <li key={item.question.key} className="flex items-start gap-3 px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-stone-500">{item.question.label}</p>
                  <p className="mt-0.5 break-words text-sm text-stone-900">{item.displayValue}</p>
                </div>
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => onEdit(item)}
                  aria-label={`Cambiar ${item.question.label}`}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-stone-200 px-2 py-1 text-xs font-medium text-stone-600 transition hover:bg-stone-50 disabled:opacity-40"
                >
                  <Pencil className="size-3" />
                  Cambiar
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
