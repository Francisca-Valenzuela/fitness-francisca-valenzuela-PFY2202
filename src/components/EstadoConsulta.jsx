export function SkeletonGrid({ cantidad = 6 }) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Cargando contenido"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: cantidad }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
        >
          <div className="mb-3 flex items-center justify-between">
            <div className="h-5 w-24 rounded-full bg-slate-200" />
            <div className="h-5 w-16 rounded-full bg-slate-200" />
          </div>
          <div className="mb-2 h-6 w-3/4 rounded bg-slate-200" />
          <div className="mb-4 h-4 w-1/2 rounded bg-slate-200" />
          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
            <div className="h-6 w-20 rounded bg-slate-200" />
            <div className="h-11 w-28 rounded-lg bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EstadoError({ mensaje, onReintentar }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center"
    >
      <svg
        className="mb-3 h-10 w-10 text-red-600"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth="1.8"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 9v3.75m9-.75a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 3.75h.008v.008H12v-.008Z"
        />
      </svg>
      <h2 className="text-base font-semibold text-red-900">
        No pudimos cargar la información
      </h2>
      <p className="mt-1 max-w-md text-sm text-red-700">{mensaje}</p>
      {onReintentar && (
        <button
          type="button"
          onClick={onReintentar}
          className="mt-4 inline-flex min-h-11 min-w-11 items-center gap-2 rounded-lg bg-red-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
        >
          Reintentar conexión
        </button>
      )}
    </div>
  );
}

export function EstadoVacio({ titulo = 'Sin resultados', descripcion, accion }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center">
      <svg
        className="mb-3 h-10 w-10 text-slate-400"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth="1.6"
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"
        />
      </svg>
      <h2 className="text-base font-semibold text-slate-900">{titulo}</h2>
      {descripcion && (
        <p className="mt-1 max-w-md text-sm text-slate-600">{descripcion}</p>
      )}
      {accion && <div className="mt-4">{accion}</div>}
    </div>
  );
}