import { useState } from 'react';
import { Link } from 'react-router';
import { useEntrenamientos } from '../hooks/useEntrenamientos';
import { SkeletonGrid, EstadoError, EstadoVacio } from '../components/EstadoConsulta';

const FORM_INICIAL = {
  titulo: '',
  duracion: '',
  categoria: '',
  caloriasQuemadas: '',
  nivel: 'Intermedio',
};

export default function Inicio() {
  const [filtros, setFiltros] = useState({ texto: '', categoria: '' });
  const {
    entrenamientos,
    categorias,
    cargando,
    error,
    recargar,
    registrarEntrenamiento,
    alternarCompletado,
    eliminarEntrenamiento,
  } = useEntrenamientos(filtros);

  const [mostrarForm, setMostrarForm] = useState(false);
  const [form, setForm] = useState(FORM_INICIAL);
  const [guardando, setGuardando] = useState(false);
  const [procesandoId, setProcesandoId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const limpiarFiltros = () => setFiltros({ texto: '', categoria: '' });

  const abrirFormulario = () => {
    setForm({ ...FORM_INICIAL, categoria: categorias[0] || 'Cardio' });
    setMostrarForm(true);
    setFeedback(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.titulo.trim() || Number(form.duracion) <= 0) return;

    const payload = {
      titulo: form.titulo.trim(),
      duracion: Number(form.duracion),
      categoria: form.categoria,
      caloriasQuemadas: Number(form.caloriasQuemadas) || Number(form.duracion) * 8,
      nivel: form.nivel,
    };

    try {
      setGuardando(true);
      setFeedback(null);
      await registrarEntrenamiento(payload);
      setFeedback({
        tipo: 'ok',
        texto: `Plan "${payload.titulo}" registrado correctamente.`,
      });
      setMostrarForm(false);
      setForm(FORM_INICIAL);
    } catch (err) {
      setFeedback({ tipo: 'error', texto: err.message });
    } finally {
      setGuardando(false);
    }
  };

  const handleToggleCompletado = async (entrenamiento) => {
    try {
      setProcesandoId(entrenamiento.id);
      setFeedback(null);
      const actualizado = await alternarCompletado(entrenamiento.id);
      setFeedback({
        tipo: 'ok',
        texto: actualizado.completado
          ? `"${entrenamiento.titulo}" marcado como completado.`
          : `"${entrenamiento.titulo}" marcado como pendiente.`,
      });
    } catch (err) {
      setFeedback({ tipo: 'error', texto: err.message });
    } finally {
      setProcesandoId(null);
    }
  };

  const handleEliminar = async (entrenamiento) => {
    try {
      setProcesandoId(entrenamiento.id);
      setFeedback(null);
      await eliminarEntrenamiento(entrenamiento.id);
      setFeedback({
        tipo: 'ok',
        texto: `Entrenamiento "${entrenamiento.titulo}" eliminado.`,
      });
    } catch (err) {
      setFeedback({ tipo: 'error', texto: err.message });
    } finally {
      setProcesandoId(null);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Planes de Entrenamiento
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Registra, filtra y realiza seguimiento de tus rutinas diarias.
          </p>
        </div>

        <button
          type="button"
          onClick={abrirFormulario}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Nuevo entrenamiento
        </button>
      </header>

      {feedback && (
        <div
          role={feedback.tipo === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          className={`mb-6 flex items-center justify-between rounded-xl border px-4 py-3 text-sm font-medium ${
            feedback.tipo === 'error'
              ? 'border-red-200 bg-red-50 text-red-900'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900'
          }`}
        >
          <span>{feedback.texto}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Cerrar mensaje"
            className="ml-4 inline-flex h-9 w-9 items-center justify-center rounded-lg hover:bg-black/5"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {mostrarForm && (
        <form
          onSubmit={handleSubmit}
          aria-label="Formulario nuevo entrenamiento"
          className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
        >
          <h2 className="mb-4 text-lg font-semibold text-slate-900">
            Registrar plan de entrenamiento
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <label htmlFor="ent-titulo" className="mb-1 block text-sm font-medium text-slate-700">
                Título del entrenamiento
              </label>
              <input
                id="ent-titulo"
                type="text"
                required
                value={form.titulo}
                onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                placeholder="Ej: Cardio Intenso 40 min"
                className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ent-categoria" className="mb-1 block text-sm font-medium text-slate-700">
                Categoría
              </label>
              <select
                id="ent-categoria"
                value={form.categoria}
                onChange={(e) => setForm({ ...form, categoria: e.target.value })}
                className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              >
                {categorias.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ent-duracion" className="mb-1 block text-sm font-medium text-slate-700">
                Duración (min)
              </label>
              <input
                id="ent-duracion"
                type="number"
                min="1"
                required
                value={form.duracion}
                onChange={(e) => setForm({ ...form, duracion: e.target.value })}
                placeholder="30"
                className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="ent-calorias" className="mb-1 block text-sm font-medium text-slate-700">
                Calorías estimadas
              </label>
              <input
                id="ent-calorias"
                type="number"
                min="1"
                value={form.caloriasQuemadas}
                onChange={(e) => setForm({ ...form, caloriasQuemadas: e.target.value })}
                placeholder="250"
                className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => setMostrarForm(false)}
              disabled={guardando}
              className="min-h-11 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="min-h-11 rounded-lg bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50"
            >
              {guardando ? 'Guardando...' : 'Guardar plan'}
            </button>
          </div>
        </form>
      )}

      {/* Filtros REST */}
      <div className="mb-6 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:grid-cols-3">
        <div>
          <label htmlFor="filtro-texto" className="mb-1 block text-xs font-semibold text-slate-700">
            Buscar entrenamiento
          </label>
          <input
            id="filtro-texto"
            type="search"
            value={filtros.texto}
            onChange={(e) => setFiltros({ ...filtros, texto: e.target.value })}
            placeholder="Ej: Cardio, Fuerza..."
            className="min-h-11 w-full rounded-lg border border-slate-300 px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="filtro-categoria" className="mb-1 block text-xs font-semibold text-slate-700">
            Categoría
          </label>
          <select
            id="filtro-categoria"
            value={filtros.categoria}
            onChange={(e) => setFiltros({ ...filtros, categoria: e.target.value })}
            className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none"
          >
            <option value="">Todas las categorías</option>
            {categorias.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={limpiarFiltros}
            className="min-h-11 w-full rounded-lg border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
          >
            Limpiar filtros
          </button>
        </div>
      </div>

      {/* Grilla de entrenamientos */}
      {cargando ? (
        <SkeletonGrid cantidad={4} />
      ) : error ? (
        <EstadoError mensaje={error} onReintentar={recargar} />
      ) : entrenamientos.length === 0 ? (
        <EstadoVacio
          titulo="No se encontraron entrenamientos"
          descripcion="Prueba cambiando los filtros o registra un nuevo plan de ejercicio."
          accion={
            <button
              type="button"
              onClick={limpiarFiltros}
              className="min-h-11 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            >
              Restablecer filtros
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {entrenamientos.map((ent) => {
            const ocupado = procesandoId === ent.id;
            return (
              <article
                key={ent.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-slate-300"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
                      {ent.categoria}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        ent.completado
                          ? 'bg-sky-100 text-sky-900'
                          : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {ent.completado ? 'Completado' : 'Pendiente'}
                    </span>
                  </div>

                  <h2 className="text-lg font-bold text-slate-900">{ent.titulo}</h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Duración: <strong className="text-slate-800">{ent.duracion} min</strong>
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                  <Link
                    to={`/entrenamiento/${ent.id}`}
                    className="inline-flex min-h-11 flex-1 items-center justify-center rounded-lg bg-slate-900 px-4 text-sm font-medium text-white hover:bg-slate-800"
                  >
                    Ver detalle
                  </Link>

                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => handleToggleCompletado(ent)}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {ent.completado ? 'Reabrir' : 'Completar'}
                  </button>

                  <button
                    type="button"
                    disabled={ocupado}
                    onClick={() => handleEliminar(ent)}
                    aria-label={`Eliminar ${ent.titulo}`}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 disabled:opacity-50"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth="1.8" stroke="currentColor" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}