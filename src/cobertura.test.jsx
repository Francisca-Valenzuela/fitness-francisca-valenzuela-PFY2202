// Pruebas de casos borde y errores que complementan App.test.jsx
import { render, screen, waitFor, renderHook, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { http, graphql, HttpResponse } from 'msw';
import { server } from './mocks/server';
import App from './App';
import Inicio from './pages/Inicio';
import { SkeletonGrid, EstadoError, EstadoVacio } from './components/EstadoConsulta';
import { useEntrenamientos } from './hooks/useEntrenamientos';
import { useGraphqlQuery } from './hooks/useGraphqlQuery';
import { entrenamientosApi } from './services/apiClient';
import { fitnessGraphql } from './services/graphqlClient';

const TITULO = 'Cardio Quemagrasas Express';

async function renderInicio() {
  const user = userEvent.setup();
  render(
    <MemoryRouter>
      <Inicio />
    </MemoryRouter>
  );
  await screen.findByText(TITULO);
  return user;
}

const fallo = (message) => () => HttpResponse.json({ message }, { status: 500 });

describe('Componentes con valores por defecto', () => {
  test('App usa BrowserRouter si no recibe otro router', async () => {
    render(<App />);
    expect(await screen.findByText(TITULO)).toBeInTheDocument();
  });

  test('los estados de consulta funcionan sin propiedades opcionales', () => {
    render(
      <>
        <SkeletonGrid />
        <EstadoError mensaje="Falla" />
        <EstadoVacio />
      </>
    );
    expect(screen.getByRole('status').children).toHaveLength(6);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.getByText('Sin resultados')).toBeInTheDocument();
  });
});

describe('Hooks', () => {
  test('useEntrenamientos funciona sin filtros', async () => {
    const { result } = renderHook(() => useEntrenamientos());
    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.entrenamientos).toHaveLength(4);
  });

  test('useGraphqlQuery funciona sin dependencias y permite recargar', async () => {
    const consulta = jest.fn().mockResolvedValue('ok');
    const { result } = renderHook(() => useGraphqlQuery(consulta));
    await waitFor(() => expect(result.current.data).toBe('ok'));

    act(() => result.current.recargar());
    await waitFor(() => expect(consulta).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(result.current.cargando).toBe(false));
  });

  test('useGraphqlQuery ignora las consultas canceladas', async () => {
    const consulta = jest
      .fn()
      .mockRejectedValue(Object.assign(new Error('cancelada'), { name: 'AbortError' }));
    const { result } = renderHook(() => useGraphqlQuery(consulta));
    await waitFor(() => expect(result.current.cargando).toBe(false));
    expect(result.current.error).toBeNull();
  });
});

describe('Hooks: desmontaje', () => {
  test('useGraphqlQuery no actualiza el estado si se desmonta antes de responder', async () => {
    let resolver;
    const consulta = () => new Promise((resolve) => (resolver = resolve));
    const { result, unmount } = renderHook(() => useGraphqlQuery(consulta));

    unmount();
    await act(async () => resolver('tarde'));

    expect(result.current.cargando).toBe(true);
  });
});

describe('Servicios: errores', () => {
  test('REST informa un error de conexión', async () => {
    server.use(http.get('/api/entrenamientos', () => HttpResponse.error()));
    await expect(entrenamientosApi.listar()).rejects.toThrow('Error de conexión');
  });

  test('REST conserva el error de cancelación', async () => {
    // Se simula fetch porque jsdom y undici usan AbortSignal distintos
    const espia = jest
      .spyOn(globalThis, 'fetch')
      .mockRejectedValue(Object.assign(new Error('cancelada'), { name: 'AbortError' }));
    await expect(entrenamientosApi.listar()).rejects.toMatchObject({ name: 'AbortError' });
    espia.mockRestore();
  });

  test('REST usa el código HTTP si la respuesta no es JSON', async () => {
    server.use(
      http.get('/api/entrenamientos', () => new HttpResponse('x', { status: 503 }))
    );
    await expect(entrenamientosApi.listar()).rejects.toThrow('Error HTTP 503');
  });

  test('GraphQL informa errores de red y errores sin mensaje', async () => {
    server.use(
      graphql.query(
        'ObtenerDetalleEntrenamiento',
        () => new HttpResponse(null, { status: 500 })
      )
    );
    await expect(fitnessGraphql.obtenerDetalleEntrenamiento(1)).rejects.toThrow(
      'Error de red GraphQL (500)'
    );

    server.use(
      graphql.query('ObtenerDetalleEntrenamiento', () =>
        HttpResponse.json({ errors: [{ message: '' }] })
      )
    );
    await expect(fitnessGraphql.obtenerDetalleEntrenamiento(1)).rejects.toThrow(
      'Error en consulta GraphQL'
    );
  });
});

describe('Inicio: interacciones y errores', () => {
  test('completa, reabre y cierra el mensaje', async () => {
    const user = await renderInicio();
    await user.click(screen.getAllByRole('button', { name: 'Completar' })[0]);
    await screen.findByText(/marcado como completado/i);

    await user.click(screen.getAllByRole('button', { name: 'Reabrir' })[0]);
    expect(await screen.findByText(/marcado como pendiente/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cerrar mensaje' }));
    expect(screen.queryByText(/marcado como pendiente/i)).not.toBeInTheDocument();
  });

  test('cancela el formulario', async () => {
    const user = await renderInicio();
    await user.click(screen.getByRole('button', { name: 'Nuevo entrenamiento' }));
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('form')).not.toBeInTheDocument();
  });

  test('no guarda un título con solo espacios', async () => {
    const user = await renderInicio();
    await user.click(screen.getByRole('button', { name: 'Nuevo entrenamiento' }));
    await user.type(screen.getByLabelText('Título del entrenamiento'), '   ');
    await user.type(screen.getByLabelText('Duración (min)'), '20');
    await user.click(screen.getByRole('button', { name: 'Guardar plan' }));
    expect(screen.getByRole('form')).toBeInTheDocument();
    expect(screen.queryByText(/registrado correctamente/i)).not.toBeInTheDocument();
  });

  test('guarda con otra categoría y calcula las calorías si no se indican', async () => {
    let enviado;
    server.use(
      http.post('/api/entrenamientos', async ({ request }) => {
        enviado = await request.json();
        return HttpResponse.json(enviado, { status: 201 });
      })
    );
    const user = await renderInicio();
    await user.click(screen.getByRole('button', { name: 'Nuevo entrenamiento' }));
    await user.type(screen.getByLabelText('Título del entrenamiento'), 'Yoga');
    // El primer selector "Categoría" es el del formulario
    await user.selectOptions(screen.getAllByLabelText('Categoría')[0], 'Flexibilidad');
    await user.type(screen.getByLabelText('Duración (min)'), '10');
    await user.click(screen.getByRole('button', { name: 'Guardar plan' }));

    await screen.findByText(/registrado correctamente/i);
    expect(enviado).toMatchObject({ categoria: 'Flexibilidad', caloriasQuemadas: 80 });
  });

  test('usa Cardio si la API no entrega categorías', async () => {
    let enviado;
    server.use(
      http.get('/api/entrenamientos', () =>
        HttpResponse.json({ entrenamientos: [], categorias: [] })
      ),
      http.post('/api/entrenamientos', async ({ request }) => {
        enviado = await request.json();
        return HttpResponse.json(enviado, { status: 201 });
      })
    );
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Inicio />
      </MemoryRouter>
    );
    await screen.findByText('No se encontraron entrenamientos');
    await user.click(screen.getByRole('button', { name: 'Nuevo entrenamiento' }));
    await user.type(screen.getByLabelText('Título del entrenamiento'), 'Trote');
    await user.type(screen.getByLabelText('Duración (min)'), '15');
    await user.click(screen.getByRole('button', { name: 'Guardar plan' }));

    await screen.findByText(/registrado correctamente/i);
    expect(enviado.categoria).toBe('Cardio');
  });

  test('muestra los errores al guardar, completar y eliminar', async () => {
    server.use(
      http.post('/api/entrenamientos', fallo('No se pudo guardar')),
      http.patch('/api/entrenamientos/:id/completar', fallo('No se pudo completar')),
      http.delete('/api/entrenamientos/:id', fallo('No se pudo eliminar'))
    );
    const user = await renderInicio();

    await user.click(screen.getAllByRole('button', { name: 'Completar' })[0]);
    expect(await screen.findByText('No se pudo completar')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: `Eliminar ${TITULO}` }));
    expect(await screen.findByText('No se pudo eliminar')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Nuevo entrenamiento' }));
    await user.type(screen.getByLabelText('Título del entrenamiento'), 'Remo');
    await user.type(screen.getByLabelText('Duración (min)'), '15');
    await user.click(screen.getByRole('button', { name: 'Guardar plan' }));
    expect(await screen.findByText('No se pudo guardar')).toBeInTheDocument();
  });
});