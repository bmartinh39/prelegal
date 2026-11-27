import type { DocumentBlock, RenderedDocument } from '@/document/types';

function renderText(text: string) {
  const parts = text.split(/(«[^»]+»)/g);
  return parts.map((part, index) => {
    if (part.startsWith('«') && part.endsWith('»')) {
      return (
        <mark
          key={index}
          className="rounded bg-amber-100 px-1 py-0.5 font-sans text-[0.85em] text-amber-900"
        >
          {part}
        </mark>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

function Block({ block }: { block: DocumentBlock }) {
  switch (block.type) {
    case 'heading':
      return block.level === 1 ? (
        <h2 className="font-serif text-xl font-semibold text-stone-900">{block.text}</h2>
      ) : block.level === 2 ? (
        <h3 className="font-serif text-lg font-semibold text-stone-900">{block.text}</h3>
      ) : (
        <h4 className="font-serif text-base font-semibold text-stone-900">{block.text}</h4>
      );

    case 'paragraph':
      return (
        <p
          className={`text-[15px] leading-7 ${
            block.emphasis === 'strong' ? 'font-semibold' : ''
          } ${block.emphasis === 'muted' ? 'italic text-stone-500' : ''}`}
        >
          {renderText(block.text)}
        </p>
      );

    case 'list':
      return block.ordered ? (
        <ol className="list-decimal space-y-1.5 pl-6 text-[15px] leading-7">
          {block.items.map((item, index) => (
            <li key={index}>{renderText(item)}</li>
          ))}
        </ol>
      ) : (
        <ul className="list-disc space-y-1.5 pl-6 text-[15px] leading-7">
          {block.items.map((item, index) => (
            <li key={index}>{renderText(item)}</li>
          ))}
        </ul>
      );

    case 'clause':
      return (
        <section className="pt-2">
          <h2 className="mb-2 font-serif text-lg font-semibold leading-snug text-stone-900">
            <span className="mr-2 text-stone-400">{block.number}.</span>
            {block.title}
          </h2>
          <div className="space-y-3">
            {block.blocks.map((inner, index) => (
              <Block key={index} block={inner} />
            ))}
          </div>
        </section>
      );

    case 'table':
      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr>
                {block.headers.map((header, index) => (
                  <th
                    key={index}
                    className="border border-stone-200 bg-stone-50 px-3 py-2 font-sans text-xs font-semibold uppercase tracking-wide text-stone-600"
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="border border-stone-200 px-3 py-2 align-top text-[13px] leading-6"
                    >
                      {renderText(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

    case 'signatures':
      return (
        <div className="mt-10 grid gap-10 border-t border-stone-200 pt-8 sm:grid-cols-2">
          {block.parties.map((party, index) => (
            <div key={`${party.label}-${index}`}>
              <p className="font-sans text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                {party.label}
              </p>
              <p className="mt-2 text-sm font-medium text-stone-900">{party.name}</p>
              {party.representative && (
                <p className="text-sm text-stone-600">{party.representative}</p>
              )}
              <div className="mt-10 border-t border-stone-400 pt-1 font-sans text-[11px] text-stone-500">
                Firma
              </div>
              <p className="mt-3 font-sans text-[11px] text-stone-500">
                {party.place}, {party.date}
              </p>
            </div>
          ))}
        </div>
      );

    case 'spacer':
      return <div className="h-4" />;
  }
}

export function DocumentView({ document }: { document: RenderedDocument }) {
  return (
    <article className="paper print-document" aria-label="Vista previa del documento">
      <header className="mb-10 text-center">
        <h1 className="font-serif text-2xl font-semibold leading-snug text-stone-900 sm:text-3xl">
          {document.title}
        </h1>
        <p className="mt-3 font-sans text-[10px] uppercase tracking-[0.18em] text-stone-400">
          {document.subtitle}
        </p>
      </header>

      <div className="space-y-5">
        {document.blocks.map((block, index) => (
          <Block key={index} block={block} />
        ))}
      </div>
    </article>
  );
}
