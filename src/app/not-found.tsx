import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-stone-100 px-6">
      <div className="max-w-md text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">404</p>
        <h1 className="mt-3 text-2xl font-semibold text-stone-900">No encontramos este borrador</h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Puede que se haya eliminado o que el enlace no sea válido.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-stone-700"
        >
          Volver al inicio
        </Link>
      </div>
    </div>
  );
}
