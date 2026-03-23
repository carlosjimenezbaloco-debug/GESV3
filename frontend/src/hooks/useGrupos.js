import { useState, useCallback } from 'react';
import apiClient from '../services/api';

export function useGrupos() {
  const [grupos, setGrupos] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    pages: 0
  });

  const listar = useCallback(async (filtros = {}) => {
    setCargando(true);
    setError(null);
    try {
      const params = new URLSearchParams(filtros);
      const response = await apiClient.get(`/grupos?${params}`);
      setGrupos(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err.message || 'Error al cargar grupos');
    } finally {
      setCargando(false);
    }
  }, []);

  const obtener = useCallback(async (id) => {
    setCargando(true);
    setError(null);
    try {
      const response = await apiClient.get(`/grupos/${id}`);
      return response.data;
    } catch (err) {
      setError(err.message || 'Error al obtener grupo');
      return null;
    } finally {
      setCargando(false);
    }
  }, []);

  const getDashboard = useCallback(async (id) => {
    setCargando(true);
    setError(null);
    try {
      const response = await apiClient.get(`/grupos/${id}/dashboard`);
      return response.data;
    } catch (err) {
      setError(err.message || 'Error al obtener dashboard');
      return null;
    } finally {
      setCargando(false);
    }
  }, []);

  const crear = useCallback(async (datos) => {
    setCargando(true);
    setError(null);
    try {
      const response = await apiClient.post('/grupos', datos);
      return response.data;
    } catch (err) {
      setError(err.message || 'Error al crear grupo');
      return null;
    } finally {
      setCargando(false);
    }
  }, []);

  const actualizar = useCallback(async (id, datos) => {
    setCargando(true);
    setError(null);
    try {
      const response = await apiClient.put(`/grupos/${id}`, datos);
      return response.data;
    } catch (err) {
      setError(err.message || 'Error al actualizar grupo');
      return null;
    } finally {
      setCargando(false);
    }
  }, []);

  return {
    grupos,
    cargando,
    error,
    pagination,
    listar,
    obtener,
    getDashboard,
    crear,
    actualizar
  };
}
