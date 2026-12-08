const BASE_URL = '/api/entrenamientos';

async function request(url, options) {
  let response;
  try {
    response = await fetch(url, {
      headers: { 'Content-Type': 'application/json', ...options.headers },
      ...options,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new Error('Error de conexión con el servidor de entrenamientos.', { cause: err });
  }

  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Error HTTP ${response.status}`);
    error.status = response.status;
    throw error;
  }

  return data;
}

export const entrenamientosApi = {
  listar({ texto = '', categoria = '', signal } = {}) {
    const params = new URLSearchParams();
    if (texto.trim()) params.set('texto', texto.trim());
    if (categoria) params.set('categoria', categoria);

    const query = params.toString();
    return request(query ? `${BASE_URL}?${query}` : BASE_URL, { signal });
  },

  crear(entrenamiento) {
    return request(BASE_URL, {
      method: 'POST',
      body: JSON.stringify(entrenamiento),
    });
  },

  alternarCompletado(id) {
    return request(`${BASE_URL}/${id}/completar`, {
      method: 'PATCH',
    });
  },

  eliminar(id) {
    return request(`${BASE_URL}/${id}`, {
      method: 'DELETE',
    });
  },
};