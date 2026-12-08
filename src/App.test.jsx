import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from './App';

function renderConRuta(rutaInicial = '/') {
  const RouterWrapper = ({ children }) => (
    <MemoryRouter initialEntries={[rutaInicial]}>{children}</MemoryRouter>
  );
  return render(<App RouterComponent={RouterWrapper} />);
}

describe('FitTrack Pro - Pruebas de Integración y Unitarias', () => {
  test('lista los entrenamientos iniciales desde la API REST mock', async () => {
    renderConRuta('/');

    expect(await screen.findByText('Cardio Quemagrasas Express')).toBeInTheDocument();
    expect(screen.getByText('Fuerza Tren Superior')).toBeInTheDocument();
    expect(screen.getByText('30 min')).toBeInTheDocument();
  });

  test('filtra entrenamientos por texto y categoría, y permite limpiar filtros', async () => {
    const user = userEvent.setup();
    renderConRuta('/');

    await screen.findByText('Cardio Quemagrasas Express');

    await user.selectOptions(screen.getByLabelText('Categoría'), 'Fuerza');
    await waitFor(() => {
      expect(screen.queryByText('Cardio Quemagrasas Express')).not.toBeInTheDocument();
      expect(screen.getByText('Fuerza Tren Superior')).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText('Buscar entrenamiento'), 'InexistenteXYZ');
    expect(await screen.findByText('No se encontraron entrenamientos')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Restablecer filtros' }));
    expect(await screen.findByText('Cardio Quemagrasas Express')).toBeInTheDocument();
  });

  test('registra un nuevo plan de entrenamiento mediante POST y lo muestra en la lista', async () => {
    const user = userEvent.setup();
    renderConRuta('/');

    await screen.findByText('Cardio Quemagrasas Express');

    await user.click(screen.getByRole('button', { name: 'Nuevo entrenamiento' }));
    await user.type(screen.getByLabelText('Título del entrenamiento'), 'Piernas y Glúteos');
    await user.type(screen.getByLabelText('Duración (min)'), '50');
    await user.type(screen.getByLabelText('Calorías estimadas'), '430');
    await user.click(screen.getByRole('button', { name: 'Guardar plan' }));

    expect(await screen.findByText(/Plan "Piernas y Glúteos" registrado/i)).toBeInTheDocument();
    expect(await screen.findByText('Piernas y Glúteos')).toBeInTheDocument();
  });

  test('permite marcar un entrenamiento como completado y eliminarlo', async () => {
    const user = userEvent.setup();
    renderConRuta('/');

    await screen.findByText('Cardio Quemagrasas Express');

    const botonesCompletar = screen.getAllByRole('button', { name: 'Completar' });
    await user.click(botonesCompletar[0]);
    expect(await screen.findByText(/marcado como completado/i)).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: 'Eliminar Cardio Quemagrasas Express' })
    );
    await waitFor(() => {
      expect(screen.queryByText('Cardio Quemagrasas Express')).not.toBeInTheDocument();
    });
  });

  test('navega al detalle del entrenamiento y carga ejercicios y calorías vía GraphQL', async () => {
    const user = userEvent.setup();
    renderConRuta('/');

    await screen.findByText('Cardio Quemagrasas Express');

    const enlacesDetalle = screen.getAllByRole('link', { name: 'Ver detalle' });
    await user.click(enlacesDetalle[0]);

    expect(await screen.findByText('320 kcal')).toBeInTheDocument();
    expect(screen.getByText('Jumping Jacks')).toBeInTheDocument();
    expect(screen.getByText('4 series × 45 seg')).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Volver a entrenamientos' }));
    expect(await screen.findByText('Planes de Entrenamiento')).toBeInTheDocument();
  });

  test('muestra alerta de error y permite reintentar cuando falla la API REST', async () => {
    const user = userEvent.setup();
    renderConRuta('/');

    await screen.findByText('Cardio Quemagrasas Express');
    await user.type(screen.getByLabelText('Buscar entrenamiento'), 'error500');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      /Error interno al obtener los entrenamientos/i
    );

    await user.clear(screen.getByLabelText('Buscar entrenamiento'));
    expect(await screen.findByText('Cardio Quemagrasas Express')).toBeInTheDocument();
  });

  test('muestra página 404 en rutas inexistentes y error GraphQL si ID no existe', async () => {
    renderConRuta('/ruta-desconocida');
    expect(screen.getByText(/404 - Página no encontrada/i)).toBeInTheDocument();

    renderConRuta('/entrenamiento/999');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      /No se encontró el entrenamiento #999/i
    );
  });
});