import { ArrowRight, Clock, FileText, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { listTemplates } from '@/document/templates/registry';
import type { LegalReviewStatus } from '@/document/types';
import { getDraftService } from '@/server/drafts';
import { createDraftAction } from './actions';

export const dynamic = 'force-dynamic';

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/Madrid',
  }).format(new Date(iso));
}

function reviewLabel(status: LegalReviewStatus): string {
  if (status === 'approved') return 'Revisada';
  if (status === 'rejected') return 'Rechazada';
  return 'Pendiente de revisión';
}

export default function HomePage() {
  const templates = listTemplates().map((template) => ({
    id: template.id,
    title: template.metadata.title,
    description: template.metadata.description,
    version: template.version,
    review: template.metadata.legalReview.status,
  }));
  const drafts = getDraftService().list();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="grid size-8 place-items-center rounded-lg bg-stone-900 text-sm font-bold text-white">
              P
            </span>
            Prelegal
          </Link>
          <span className="text-xs font-medium text-stone-500">Borradores · España</span>
        </div>
      </header>

      <main className="flex-1">
        <section className="mx-auto max-w-6xl px-6 pb-10 pt-16">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
            Documentos legales para empresas
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
            De la conversación al borrador, sin perder el control del texto.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-stone-600">
            Elige una plantilla. La asistente te pregunta lo necesario y el documento se construye a
            la derecha con cláusulas revisables. El texto legal no lo inventa un modelo: sale de la
            plantilla y de tus respuestas confirmadas.
          </p>
        </section>

        <section className="mx-auto max-w-6xl px-6 pb-16">
          <div className="grid gap-4 md:grid-cols-2">
            {templates.map((template) => (
              <article
                key={template.id}
                className="flex flex-col rounded-2xl border border-stone-200 bg-white p-6 shadow-sm transition hover:border-stone-300 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-4">
                  <h2 className="text-lg font-semibold tracking-tight text-stone-900">
                    {template.title}
                  </h2>
                  <span className="shrink-0 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600">
                    v{template.version}
                  </span>
                </div>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-stone-600">
                  {template.description}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                      template.review === 'approved'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    <span className="size-1.5 rounded-full bg-current" />
                    {reviewLabel(template.review)}
                  </span>
                  <form action={createDraftAction}>
                    <input type="hidden" name="templateId" value={template.id} />
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-stone-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
                    >
                      Crear borrador
                      <ArrowRight className="size-4" />
                    </button>
                  </form>
                </div>
              </article>
            ))}
          </div>
        </section>

        {drafts.length > 0 && (
          <section className="mx-auto max-w-6xl px-6 pb-20">
            <div className="flex items-center gap-2">
              <Clock className="size-4 text-stone-400" />
              <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Borradores recientes
              </h2>
            </div>
            <div className="mt-4 divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white">
              {drafts.map((draft) => (
                <Link
                  key={draft.id}
                  href={`/drafts/${draft.id}`}
                  className="flex items-center gap-4 px-5 py-4 transition hover:bg-stone-50"
                >
                  <FileText className="size-5 shrink-0 text-stone-400" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-stone-900">{draft.title}</p>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {formatDateTime(draft.updatedAt)} · {draft.progress.answered}/
                      {draft.progress.total} respuestas
                    </p>
                  </div>
                  <span className="shrink-0 text-xs font-medium text-stone-500">
                    {draft.complete ? 'Completo' : `${draft.progress.percent}%`}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="mx-auto max-w-6xl px-6 pb-20">
          <div className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-white p-5 text-sm leading-relaxed text-stone-600">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-emerald-600" />
            <p>
              <strong className="font-medium text-stone-900">Borradores, no asesoramiento.</strong>{' '}
              Prelegal genera documentos editables a partir de plantillas. Las plantillas están
              pendientes de revisión por un abogado español antes de su uso en producción.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-6 text-xs leading-relaxed text-stone-500">
          Prelegal · Documentos societarios y tecnológicos para empresas españolas.
        </div>
      </footer>
    </div>
  );
}
