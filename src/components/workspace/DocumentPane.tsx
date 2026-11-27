'use client';

import { FileText } from 'lucide-react';
import { DocumentView } from '@/components/document/DocumentView';
import type { DraftView } from '@/server/drafts';

export function DocumentPane({ view }: { view: DraftView }) {
  const clauseCount = view.document.blocks.filter((block) => block.type === 'clause').length;

  return (
    <section className="flex min-h-0 flex-col bg-stone-100 lg:h-full">
      <div className="no-print flex shrink-0 items-center justify-between border-b border-stone-200 bg-white px-5 py-3">
        <div className="flex items-center gap-2">
          <FileText className="size-4 text-stone-500" />
          <span className="text-sm font-medium text-stone-900">Vista previa</span>
          {view.document.incomplete && (
            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700">
              Incompleto
            </span>
          )}
        </div>
        <span className="text-[11px] text-stone-500">{clauseCount} cláusulas</span>
      </div>

      <div className="scroll-slim min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        {view.template.legalReview.status !== 'approved' && (
          <div className="no-print mx-auto mb-4 max-w-[820px] rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
            <strong className="font-semibold">Plantilla pendiente de revisión legal.</strong> Este
            borrador sirve para probar el flujo. No lo uses en producción sin la revisión de un
            abogado español.
          </div>
        )}

        {view.document.incomplete && (
          <div className="no-print mx-auto mb-4 max-w-[820px] rounded-xl border border-stone-200 bg-white px-4 py-3 text-xs leading-relaxed text-stone-600">
            Faltan {view.document.missing.length} respuestas. Los huecos aparecen marcados como
            «Pendiente» y no se incluirán en el Word hasta que confirmes todos los datos.
          </div>
        )}

        <DocumentView document={view.document} />
      </div>
    </section>
  );
}
