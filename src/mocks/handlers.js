import { http, graphql, HttpResponse, delay } from 'msw';
import {
  entrenamientosMock,
  categoriasEntrenamiento,
  generarSiguienteId,
  setEntrenamientosMock,
} from './data/entrenamientosData';

const RETRASO_MS = process.env.NODE_ENV === 'test' ? 10 : 300;

export const handlers = [
  http.get('/api/entrenamientos', async ({ request }) => {
    await delay(RETRASO_MS);
    const url = new URL(request.url);
    const texto = (url.searchParams.get('texto') || '').trim().toLowerCase();
    const categoria = url.searchParams.get('categoria') || '';

    if (texto === 'error500') {
      return HttpResponse.json(
        { message: 'Error interno al obtener los entrenamientos.' },
        { status: 500 }
      );
    }

    const filtrados = entrenamientosMock.filter((e) => {
      const okTexto = !texto || e.titulo.toLowerCase().includes(texto);
      const okCategoria = !categoria || e.categoria === categoria;
      return okTexto && okCategoria;
    });

    return HttpResponse.json({
      entrenamientos: filtrados.map(({ id, titulo, duracion, categoria, completado }) => ({
        id,
        titulo,
        duracion,
        categoria,
        completado,
      })),
      categorias: categoriasEntrenamiento,
    });
  }),

  http.post('/api/entrenamientos', async ({ request }) => {
    await delay(RETRASO_MS);
    const body = await request.json();

    if (!body.titulo?.trim() || Number(body.duracion) <= 0) {
      return HttpResponse.json(
        { message: 'Título y duración válida son obligatorios.' },
        { status: 400 }
      );
    }

    const nuevo = {
      id: generarSiguienteId(),
      titulo: body.titulo.trim(),
      duracion: Number(body.duracion),
      categoria: body.categoria || 'Cardio',
      caloriasQuemadas: Number(body.caloriasQuemadas) || Number(body.duracion) * 8,
      nivel: body.nivel || 'Intermedio',
      completado: false,
      ejercicios: body.ejercicios?.length
        ? body.ejercicios
        : [{ nombre: 'Circuito general guiado', series: 3, repeticiones: '12 reps' }],
    };

    setEntrenamientosMock([...entrenamientosMock, nuevo]);
    return HttpResponse.json(nuevo, { status: 201 });
  }),

  http.patch('/api/entrenamientos/:id/completar', async ({ params }) => {
    await delay(RETRASO_MS);
    const id = Number(params.id);
    const existe = entrenamientosMock.find((e) => e.id === id);

    if (!existe) {
      return HttpResponse.json({ message: 'Entrenamiento no encontrado.' }, { status: 404 });
    }

    const actualizado = { ...existe, completado: !existe.completado };
    setEntrenamientosMock(
      entrenamientosMock.map((e) => (e.id === id ? actualizado : e))
    );
    return HttpResponse.json(actualizado);
  }),

  http.delete('/api/entrenamientos/:id', async ({ params }) => {
    await delay(RETRASO_MS);
    const id = Number(params.id);
    const existe = entrenamientosMock.some((e) => e.id === id);

    if (!existe) {
      return HttpResponse.json({ message: 'Entrenamiento no encontrado.' }, { status: 404 });
    }

    setEntrenamientosMock(entrenamientosMock.filter((e) => e.id !== id));
    return new HttpResponse(null, { status: 204 });
  }),

  graphql.query('ObtenerDetalleEntrenamiento', async ({ variables }) => {
    await delay(RETRASO_MS);
    const entrenamiento = entrenamientosMock.find((e) => e.id === Number(variables.id));

    if (!entrenamiento) {
      return HttpResponse.json({
        errors: [{ message: `No se encontró el entrenamiento #${variables.id}` }],
      });
    }

    return HttpResponse.json({
      data: {
        entrenamiento,
      },
    });
  }),
];