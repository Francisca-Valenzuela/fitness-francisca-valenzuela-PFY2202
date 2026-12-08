import { BrowserRouter, Routes, Route, NavLink, Link } from 'react-router';
import Inicio from './pages/Inicio';
import DetalleEntrenamiento from './pages/DetalleEntrenamiento';

function PaginaNoEncontrada() {
  return (
    <section className="mx-auto max-w-2xl px-4 py-16 text-center">
      <h1 className="text-3xl font-bold text-slate-900">404 - Página no encontrada</h1>
      <p className="mt-2 text-sm text-slate-600">
        La ruta solicitada no existe dentro del gestor de entrenamientos.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
      >
        Ir al inicio
      </Link>
    </section>
  );
}

export default function App({ RouterComponent = BrowserRouter }) {
  return (
    <RouterComponent>
      <div className="min-h-screen bg-slate-50 text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <nav
            aria-label="Navegación principal"
            className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3"
          >
            <NavLink
              to="/"
              end
              className="text-lg font-bold text-emerald-800"
            >
              FitTrack Pro
            </NavLink>
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `inline-flex min-h-11 items-center rounded-lg px-3 text-sm font-medium ${
                  isActive
                    ? 'bg-emerald-50 text-emerald-900'
                    : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              Mis Entrenamientos
            </NavLink>
          </nav>
        </header>

        <main>
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/entrenamiento/:id" element={<DetalleEntrenamiento />} />
            <Route path="*" element={<PaginaNoEncontrada />} />
          </Routes>
        </main>
      </div>
    </RouterComponent>
  );
}
