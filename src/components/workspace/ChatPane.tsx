'use client';

import { Bot, CheckCircle2, ListChecks, Loader2, MessageSquare, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ChatMessage } from '@/conversation/types';
import type { AnswerValue } from '@/document/types';
import type { AnsweredQuestion, DraftView } from '@/server/drafts';
import { AnswersPanel } from './AnswersPanel';
import { QuestionInput } from './QuestionInput';

interface ChatPaneProps {
  view: DraftView;
  busy: boolean;
  onSendText: (text: string) => void;
  onAnswer: (key: string, value: AnswerValue) => void;
  editing: AnsweredQuestion | null;
  onEdit: (item: AnsweredQuestion | null) => void;
}

function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] rounded-2xl rounded-br-md bg-stone-900 px-4 py-2.5 text-sm leading-relaxed text-white">
          {message.text}
        </div>
      </div>
    );
  }

  const tone =
    message.kind === 'clarification'
      ? 'bg-amber-50 text-amber-950 ring-1 ring-amber-200'
      : message.kind === 'update'
        ? 'bg-sky-50 text-sky-950 ring-1 ring-sky-200'
        : message.kind === 'completion'
          ? 'bg-emerald-50 text-emerald-950 ring-1 ring-emerald-200'
          : 'bg-stone-100 text-stone-800';

  return (
    <div className="flex gap-2">
      <div className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-stone-900 text-[10px] font-bold text-white">
        P
      </div>
      <div
        className={`max-w-[85%] rounded-2xl rounded-tl-md px-4 py-2.5 text-sm leading-relaxed ${tone}`}
      >
        {message.text.split('\n').map((line, index) => (
          <p key={index} className={index > 0 ? 'mt-1.5' : ''}>
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

function ConfirmationCard({
  label,
  displayValue,
  busy,
  onSendText,
}: {
  label: string;
  displayValue: string;
  busy: boolean;
  onSendText: (text: string) => void;
}) {
  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-700">
        Confirma el dato
      </p>
      <p className="mt-1 text-sm leading-relaxed text-amber-950">
        <span className="font-medium">{label}:</span> {displayValue}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => onSendText('sí')}
          className="rounded-lg bg-stone-900 px-3 py-2 text-xs font-medium text-white transition hover:bg-stone-700 disabled:opacity-50"
        >
          Sí, es correcto
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => onSendText('no')}
          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
        >
          Corregir
        </button>
      </div>
    </div>
  );
}

function CompletionCard() {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
      <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-600" />
      <div>
        <p className="text-sm font-medium text-emerald-900">Documento completo</p>
        <p className="mt-0.5 text-xs leading-relaxed text-emerald-800">
          Revisa la vista previa y expórtalo a Word. Si necesitas cambiar algo, abre «Respuestas» y
          pulsa «Cambiar».
        </p>
      </div>
    </div>
  );
}

function EditingBanner({ item, onCancel }: { item: AnsweredQuestion; onCancel: () => void }) {
  return (
    <div className="mb-3 flex items-start justify-between gap-3 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs text-sky-900">
      <p className="min-w-0">
        Cambiando <strong className="font-semibold">{item.question.label}</strong>. Valor actual:{' '}
        <span className="break-words">{item.displayValue}</span>
      </p>
      <button
        type="button"
        onClick={onCancel}
        className="inline-flex shrink-0 items-center gap-1 font-medium underline underline-offset-2"
      >
        <X className="size-3" />
        Cancelar
      </button>
    </div>
  );
}

export function ChatPane({ view, busy, onSendText, onAnswer, editing, onEdit }: ChatPaneProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showAnswers, setShowAnswers] = useState(false);

  // Scroll to the newest message whenever the conversation or the pending state changes.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the effect must re-run on new messages
  useEffect(() => {
    const element = scrollRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [view.conversation.messages.length, busy, showAnswers]);

  return (
    <section className="no-print flex h-[62dvh] min-h-0 flex-col border-b border-stone-200 bg-white lg:h-auto lg:border-b-0 lg:border-r">
      <div className="flex shrink-0 items-center justify-between border-b border-stone-100 px-5 py-3">
        <div className="flex items-center gap-2">
          <Bot className="size-4 text-amber-600" />
          <span className="text-sm font-medium text-stone-900">Asistente</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-stone-400">
            {view.llmEnabled ? 'IA activa' : 'Modo guiado'}
          </span>
          <button
            type="button"
            onClick={() => setShowAnswers((shown) => !shown)}
            aria-pressed={showAnswers}
            className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 px-2 py-1 text-xs font-medium text-stone-600 transition hover:bg-stone-50"
          >
            {showAnswers ? (
              <MessageSquare className="size-3.5" />
            ) : (
              <ListChecks className="size-3.5" />
            )}
            {showAnswers ? 'Conversación' : `Respuestas (${view.answered.length})`}
          </button>
        </div>
      </div>

      <div ref={scrollRef} className="scroll-slim min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5">
        {showAnswers ? (
          <AnswersPanel
            answered={view.answered}
            disabled={busy || view.confirmation !== null}
            onEdit={(item) => {
              onEdit(item);
              setShowAnswers(false);
            }}
          />
        ) : (
          <div className="space-y-4">
            {view.conversation.messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))}
            {busy && (
              <div className="flex items-center gap-2 pl-9 text-xs text-stone-400">
                <Loader2 className="size-3.5 animate-spin" />
                Pensando…
              </div>
            )}
          </div>
        )}
      </div>

      <div className="shrink-0 border-t border-stone-200 bg-stone-50 p-4">
        {view.confirmation ? (
          <ConfirmationCard
            label={view.confirmation.label}
            displayValue={view.confirmation.displayValue}
            busy={busy}
            onSendText={onSendText}
          />
        ) : editing ? (
          <>
            <EditingBanner item={editing} onCancel={() => onEdit(null)} />
            <QuestionInput
              key={`edit-${editing.question.key}`}
              question={editing.question}
              initialValue={editing.value}
              busy={busy}
              onSendText={onSendText}
              onAnswer={onAnswer}
            />
          </>
        ) : view.question ? (
          <QuestionInput
            key={view.question.key}
            question={view.question}
            busy={busy}
            onSendText={onSendText}
            onAnswer={onAnswer}
          />
        ) : (
          <CompletionCard />
        )}
      </div>
    </section>
  );
}
