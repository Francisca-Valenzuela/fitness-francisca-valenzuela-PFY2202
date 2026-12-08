async function ejecutarQuery({ query, variables, signal }) {
  const response = await fetch('/graphql', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Error de red GraphQL (${response.status})`);
  }

  const { data, errors } = await response.json();

  if (errors?.length) {
    throw new Error(errors[0].message || 'Error en consulta GraphQL');
  }

  return data;
}

export const fitnessGraphql = {
  obtenerDetalleEntrenamiento(id, { signal } = {}) {
    return ejecutarQuery({
      query: `
        query ObtenerDetalleEntrenamiento($id: ID!) {
          entrenamiento(id: $id) {
            id
            titulo
            duracion
            categoria
            caloriasQuemadas
            nivel
            completado
            ejercicios {
              nombre
              series
              repeticiones
            }
          }
        }
      `,
      variables: { id },
      signal,
    });
  },
};