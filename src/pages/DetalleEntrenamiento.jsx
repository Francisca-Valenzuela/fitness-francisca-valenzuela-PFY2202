import { useParams, Link } from 'react-router';
import { fitnessGraphql } from '../services/graphqlClient';
import { useGraphqlQuery } from '../hooks/useGraphqlQuery';
import { SkeletonGrid, EstadoError } from '../components/EstadoConsulta';

export default function DetalleEntrenamiento() {
  const { id } = useParams();
  const { data, cargando, error, recargar } = useGraphqlQuery(
    ({ signal }) => fitnessGraphql.obtenerDetalleEntrenamiento(id, { signal }),
    [id]
  );

  if (cargando) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-8">
        <SkeletonGrid cantidad={2} />
      </section>
    );
  }

  if (error) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-8">
        <EstadoError mensaje={error} onReintentar={recargar} />
        <div className="mt-4">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Volver a entrenamientos
          </Link>
        </div>
      </section>
    );
  }

  const entrenamiento = data?.entrenamiento;

  return (
    <section className="mx-auto max-w-4xl px-4 py-8">
      <Link
        to="/"
        className="mb-6 inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
        </svg>
        Volver a entrenamientos
      </Link>

      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-6">
          <div>
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
              {entrenamiento.categoria}
            </span>
            <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
              {entrenamiento.titulo}
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Nivel: <strong className="text-slate-800">{entrenamiento.nivel}</strong> · Duración: <strong className="text-slate-800">{entrenamiento.duracion} min</strong>
            </p>
          </div>

          <div className="rounded-xl bg-amber-50 px-4 py-3 text-left sm:text-right">
            <p className="text-xs font-medium text-amber-800">Gasto energético estimado</p>
            <p className="text-2xl font-bold text-amber-950">
              {entrenamiento.caloriasQuemadas} kcal
            </p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-lg font-semibold text-slate-900">
            Ejercicios de la rutina
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Detalle obtenido mediante consulta GraphQL
          </p>

          <ul className="mt-4 space-y-3">
            {entrenamiento.ejercicios.map((ej, idx) => (
              <li
                key={idx}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5"
              >
                <span className="text-sm font-semibold text-slate-900">{ej.nombre}</span>
                <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-2xs">
                  {ej.series} series × {ej.repeticiones}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </section>
  );
}