'use client';

import { Send } from 'lucide-react';
import { useState } from 'react';
import type { AnswerValue } from '@/document/types';
import type { QuestionView } from '@/server/drafts';

interface QuestionInputProps {
  question: QuestionView;
  busy: boolean;
  onSendText: (text: string) => void;
  onAnswer: (key: string, value: AnswerValue) => void;
  /** Current answer, used to pre-fill the input when changing an earlier answer. */
  initialValue?: AnswerValue;
}

function toInputText(value: AnswerValue | undefined): string {
  if (value === undefined || value === null || typeof value === 'boolean') return '';
  return Array.isArray(value) ? value.join('\n') : String(value);
}

export function QuestionInput({
  question,
  busy,
  onSendText,
  onAnswer,
  initialValue,
}: QuestionInputProps) {
  const [text, setText] = useState(() => toInputText(initialValue));
  const [value, setValue] = useState(() => toInputText(initialValue));

  const submitText = () => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    onSendText(trimmed);
  };

  const submitValue = () => {
    if (!value || busy) return;
    onAnswer(
      question.key,
      question.type === 'number' || question.type === 'money' ? Number(value) : value,
    );
  };

  return (
    <div>
      <div className="mb-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-400">
          {question.section}
        </p>
        <p className="mt-1 text-sm font-medium leading-snug text-stone-900">{question.prompt}</p>
        {question.help && (
          <p className="mt-1 text-xs leading-relaxed text-stone-500">{question.help}</p>
        )}
      </div>

      {question.type === 'boolean' && (
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onAnswer(question.key, true)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800 transition hover:border-stone-400 hover:bg-stone-50 disabled:opacity-50"
          >
            Sí
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onAnswer(question.key, false)}
            className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-800 transition hover:border-stone-400 hover:bg-stone-50 disabled:opacity-50"
          >
            No
          </button>
        </div>
      )}

      {question.type === 'choice' && (
        <div className="grid gap-2 sm:grid-cols-2">
          {question.options?.map((option) => (
            <button
              key={option.value}
              type="button"
              disabled={busy}
              onClick={() => onAnswer(question.key, option.value)}
              className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-left text-sm font-medium text-stone-800 transition hover:border-stone-400 hover:bg-stone-50 disabled:opacity-50"
            >
              {option.label}
            </button>
          ))}
        </div>
      )}

      {(question.type === 'date' || question.type === 'number' || question.type === 'money') && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submitValue();
          }}
          className="flex gap-2"
        >
          <input
            type={question.type === 'date' ? 'date' : 'number'}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            step={question.type === 'money' ? '0.01' : question.type === 'number' ? '1' : undefined}
            min={question.type === 'number' || question.type === 'money' ? '0' : undefined}
            disabled={busy}
            className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 outline-none transition focus:border-stone-500 focus:ring-2 focus:ring-stone-200 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!value || busy}
            className="grid size-10 shrink-0 place-items-center rounded-lg bg-stone-900 text-white transition hover:bg-stone-700 disabled:opacity-40"
            aria-label="Enviar respuesta"
          >
            <Send className="size-4" />
          </button>
        </form>
      )}

      {(question.type === 'text' || question.type === 'longtext' || question.type === 'list') && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submitText();
          }}
          className="flex items-end gap-2"
        >
          <textarea
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                submitText();
              }
            }}
            rows={question.type === 'text' ? 1 : 3}
            placeholder="Escribe tu respuesta…"
            disabled={busy}
            className="min-w-0 flex-1 resize-none rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm leading-relaxed text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-stone-500 focus:ring-2 focus:ring-stone-200 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!text.trim() || busy}
            className="grid size-10 shrink-0 place-items-center rounded-lg bg-stone-900 text-white transition hover:bg-stone-700 disabled:opacity-40"
            aria-label="Enviar respuesta"
          >
            <Send className="size-4" />
          </button>
        </form>
      )}
    </div>
  );
}
