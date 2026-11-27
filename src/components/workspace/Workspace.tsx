'use client';

import { ArrowLeft, Download, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import type { AnswerValue } from '@/document/types';
import type { AnsweredQuestion, DraftView } from '@/server/drafts';
import { ChatPane } from './ChatPane';
import { DocumentPane } from './DocumentPane';

export function Workspace({ initialView }: { initialView: DraftView }) {
  const [view, setView] = useState(initialView);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<AnsweredQuestion | null>(null);

  const send = async (path: string, body: unknown) => {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(`/api/drafts/${view.draft.id}${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string }
        | DraftView
        | null;

      if (!response.ok) {
        const message =
          data && 'error' in data && data.error ? data.error : 'No se pudo actualizar el borrador.';
        throw new Error(message);
      }

      const next = data as DraftView;
      setView(next);
      // Keep the edit open only while the assistant is still asking about that answer.
      const last = next.conversation.messages.at(-1);
      const key = editing?.question.key;
      const stillEditing =
        key !== undefined &&
        (next.confirmation?.key === key ||
          (!next.confirmation && last?.kind === 'clarification' && last.questionKey === key));
      if (!stillEditing) setEditing(null);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo actualizar el borrador.');
    } finally {
      setBusy(false);
    }
  };

  const sendText = (text: string) => {
    void send('/messages', { text, questionKey: editing?.question.key });
  };

  const sendAnswer = (key: string, value: AnswerValue) => {
    void send('/answers', { key, value });
  };

  const exportHref = `/api/drafts/${view.draft.id}/export/docx`;
  const exportDisabled = view.document.incomplete;

  return (
    <div className="flex h-dvh flex-col bg-stone-100">
      <header className="no-print flex h-16 shrink-0 items-center justify-between gap-3 border-b border-stone-200 bg-white px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            className="grid size-9 shrink-0 place-items-center rounded-lg border border-stone-200 text-stone-600 transition hover:bg-stone-50"
            aria-label="Volver al inicio"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-stone-900">
              {view.draft.templateTitle}
            </p>
            <p className="text-[11px] text-stone-500">Borrador · v{view.draft.templateVersion}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <div className="hidden items-center gap-2 sm:flex">
            <div className="h-1.5 w-24 overflow-hidden rounded-full bg-stone-200">
              <div
                className="h-full rounded-full bg-emerald-600 transition-all"
                style={{ width: `${view.progress.percent}%` }}
              />
            </div>
            <span className="text-[11px] font-medium text-stone-500">{view.progress.percent}%</span>
          </div>

          <a
            href={exportHref}
            aria-disabled={exportDisabled}
            title={
              exportDisabled
                ? 'Completa el cuestionario para exportar el documento'
                : 'Descargar en Word'
            }
            onClick={(event) => {
              if (exportDisabled) {
                event.preventDefault();
                setError('Completa el cuestionario para exportar el documento.');
              }
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition ${
              exportDisabled
                ? 'cursor-not-allowed bg-stone-100 text-stone-400'
                : 'bg-stone-900 text-white hover:bg-stone-700'
            }`}
          >
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Download className="size-4" />}
            Word
          </a>
        </div>
      </header>

      {error && (
        <div className="no-print flex items-center justify-between gap-3 border-b border-red-200 bg-red-50 px-4 py-2 text-xs text-red-800 sm:px-6">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="font-medium underline underline-offset-2"
          >
            Cerrar
          </button>
        </div>
      )}

      <main className="flex-1 overflow-y-auto lg:grid lg:min-h-0 lg:grid-cols-[minmax(380px,44%)_1fr] lg:overflow-hidden">
        <ChatPane
          view={view}
          busy={busy}
          onSendText={sendText}
          onAnswer={sendAnswer}
          editing={editing}
          onEdit={setEditing}
        />
        <DocumentPane view={view} />
      </main>
    </div>
  );
}
