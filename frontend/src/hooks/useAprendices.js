import { useState, useCallback } from 'react';
import apiClient from '../services/api';

export function useAprendices() {
  const [aprendices, setAprendices] = useState([]);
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
      const response = await apiClient.get(`/aprendices?${params}`);
      setAprendices(response.data);
      setPagination(response.pagination);
    } catch (err) {
      setError(err.message || 'Error al cargar aprendices');
    } finally {
      setCargando(false);
    }
  }, []);

  const obtener = useCallback(async (id) => {
    setCargando(true);
    setError(null);
    try {
      const response = await apiClient.get(`/aprendices/${id}`);
      return response.data;
    } catch (err) {
      setError(err.message || 'Error al obtener aprendiz');
      return null;
    } finally {
      setCargando(false);
    }
  }, []);

  const crear = useCallback(async (datos) => {
    setCargando(true);
    setError(null);
    try {
      const response = await apiClient.post('/aprendices', datos);
      return response.data;
    } catch (err) {
      setError(err.message || 'Error al crear aprendiz');
      return null;
    } finally {
      setCargando(false);
    }
  }, []);

  const actualizar = useCallback(async (id, datos) => {
    setCargando(true);
    setError(null);
    try {
      const response = await apiClient.put(`/aprendices/${id}`, datos);
      return response.data;
    } catch (err) {
      setError(err.message || 'Error al actualizar aprendiz');
      return null;
    } finally {
      setCargando(false);
    }
  }, []);

  const eliminar = useCallback(async (id) => {
    setCargando(true);
    setError(null);
    try {
      const response = await apiClient.delete(`/aprendices/${id}`);
      return response.success;
    } catch (err) {
      setError(err.message || 'Error al eliminar aprendiz');
      return false;
    } finally {
      setCargando(false);
    }
  }, []);

  return {
    aprendices,
    cargando,
    error,
    pagination,
    listar,
    obtener,
    crear,
    actualizar,
    eliminar
  };
}
