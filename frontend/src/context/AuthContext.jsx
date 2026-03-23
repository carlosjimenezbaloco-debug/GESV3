import { createContext, useState, useContext, useEffect } from 'react';
import apiClient from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [token, setToken] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Restaurar sesión al cargar
  useEffect(() => {
    const tokenGuardado = localStorage.getItem('token');
    const usuarioGuardado = localStorage.getItem('usuario');

    if (tokenGuardado && usuarioGuardado) {
      setToken(tokenGuardado);
      setUsuario(JSON.parse(usuarioGuardado));
    }

    setCargando(false);
  }, []);

  const login = async (email, password) => {
    try {
      setError(null);
      const response = await apiClient.post('/auth/login', { email, password });

      const { token: nuevoToken, usuario: nuevoUsuario } = response.data;

      setToken(nuevoToken);
      setUsuario(nuevoUsuario);

      localStorage.setItem('token', nuevoToken);
      localStorage.setItem('usuario', JSON.stringify(nuevoUsuario));

      return { success: true };
    } catch (err) {
      const mensaje = err.message || 'Error al iniciar sesión';
      setError(mensaje);
      return { success: false, error: mensaje };
    }
  };

  const logout = () => {
    setToken(null);
    setUsuario(null);
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
  };

  const estaAutenticado = () => !!token;

  const tieneRol = (...rolesPermitidos) => {
    return usuario && rolesPermitidos.includes(usuario.rol);
  };

  const value = {
    usuario,
    token,
    cargando,
    error,
    login,
    logout,
    estaAutenticado,
    tieneRol
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
};
