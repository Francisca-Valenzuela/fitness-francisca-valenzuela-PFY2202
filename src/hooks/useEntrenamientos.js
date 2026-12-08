import { useState, useEffect, useCallback } from 'react';
import { entrenamientosApi } from '../services/apiClient';

export function useEntrenamientos(filtros = {}) {
  const { texto = '', categoria = '' } = filtros;
  const [entrenamientos, setEntrenamientos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [tick, setTick] = useState(0);

  const recargar = useCallback(() => setTick((t) => t + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    setCargando(true);
    setError(null);

    entrenamientosApi
      .listar({ texto, categoria, signal: controller.signal })
      .then((data) => {
        setEntrenamientos(data.entrenamientos);
        setCategorias(data.categorias);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setCargando(false);
      });

    return () => controller.abort();
  }, [texto, categoria, tick]);

  const registrarEntrenamiento = async (nuevo) => {
    const creado = await entrenamientosApi.crear(nuevo);
    recargar();
    return creado;
  };

  const alternarCompletado = async (id) => {
    const actualizado = await entrenamientosApi.alternarCompletado(id);
    setEntrenamientos((prev) =>
      prev.map((e) => (e.id === id ? { ...e, completado: actualizado.completado } : e))
    );
    return actualizado;
  };

  const eliminarEntrenamiento = async (id) => {
    await entrenamientosApi.eliminar(id);
    setEntrenamientos((prev) => prev.filter((e) => e.id !== id));
  };

  return {
    entrenamientos,
    categorias,
    cargando,
    error,
    recargar,
    registrarEntrenamiento,
    alternarCompletado,
    eliminarEntrenamiento,
  };
}