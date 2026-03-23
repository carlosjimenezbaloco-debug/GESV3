import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAprendices } from '../hooks/useAprendices';
import AlertaSemaforizada from '../components/AlertaSemaforizada';

const ESTADOS_APRENDIZ = ['activo', 'inactivo', 'desertado', 'completado', 'suspendido'];
const COLORES_ESTADO = {
  activo: 'verde',
  inactivo: 'amarillo',
  desertado: 'rojo',
  completado: 'verde',
  suspendido: 'amarillo'
};

export default function Aprendices() {
  const navigate = useNavigate();
  const { aprendices, cargando, error, pagination, listar } = useAprendices();

  const [filtros, setFiltros] = useState({
    search: '',
    estado: '',
    page: 1,
    limit: 10
  });

  useEffect(() => {
    listar(filtros);
  }, [filtros]);

  const handleFiltroChange = (campo, valor) => {
    setFiltros(prev => ({
      ...prev,
      [campo]: valor,
      page: 1 // Reset a página 1
    }));
  };

  const handlePageChange = (nuevaPagina) => {
    setFiltros(prev => ({
      ...prev,
      page: nuevaPagina
    }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-primary-600">Aprendices</h1>
            <p className="text-gray-600">Total: {pagination.total} registros</p>
          </div>
          <button
            onClick={() => navigate('/aprendices/nuevo')}
            className="btn-primary"
          >
            + Nuevo Aprendiz
          </button>
        </div>
      </header>

      {/* Filtros */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="card mb-6">
          <h2 className="text-lg font-semibold mb-4">Filtros</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Búsqueda */}
            <input
              type="text"
              placeholder="Buscar por nombre, documento o email..."
              value={filtros.search}
              onChange={(e) => handleFiltroChange('search', e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            />

            {/* Estado */}
            <select
              value={filtros.estado}
              onChange={(e) => handleFiltroChange('estado', e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Todos los estados</option>
              {ESTADOS_APRENDIZ.map(estado => (
                <option key={estado} value={estado}>
                  {estado.charAt(0).toUpperCase() + estado.slice(1)}
                </option>
              ))}
            </select>

            {/* Límite por página */}
            <select
              value={filtros.limit}
              onChange={(e) => handleFiltroChange('limit', e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="10">10 por página</option>
              <option value="25">25 por página</option>
              <option value="50">50 por página</option>
            </select>
          </div>
        </div>

        {/* Tabla */}
        <div className="card">
          {error && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-4">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {cargando ? (
            <div className="flex justify-center py-8">
              <div className="spinner border-4 border-gray-300 border-t-primary-500 rounded-full w-12 h-12"></div>
            </div>
          ) : aprendices.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500">No se encontraron aprendices</p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 bg-gray-50">
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Documento</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Nombre</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Grupo</th>
                      <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Estado</th>
                      <th className="px-6 py-3 text-center text-sm font-semibold text-gray-700">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aprendices.map(aprendiz => (
                      <tr key={aprendiz.id} className="border-b border-gray-200 hover:bg-gray-50">
                        <td className="px-6 py-4 text-sm text-gray-700">{aprendiz.documento}</td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">{aprendiz.nombre}</td>
                        <td className="px-6 py-4 text-sm text-gray-600">{aprendiz.email || '-'}</td>
                        <td className="px-6 py-4 text-sm text-gray-700">{aprendiz.grupo?.codigo || '-'}</td>
                        <td className="px-6 py-4 text-sm">
                          <AlertaSemaforizada
                            estado={COLORES_ESTADO[aprendiz.estado]}
                            texto={aprendiz.estado}
                          />
                        </td>
                        <td className="px-6 py-4 text-center text-sm">
                          <button
                            onClick={() => navigate(`/aprendices/${aprendiz.id}`)}
                            className="text-primary-600 hover:text-primary-800 font-medium"
                          >
                            Ver
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Paginación */}
              <div className="mt-6 flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Página {pagination.page} de {pagination.pages}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handlePageChange(filtros.page - 1)}
                    disabled={filtros.page === 1}
                    className="btn-secondary btn-sm disabled:opacity-50"
                  >
                    Anterior
                  </button>
                  {Array.from({ length: Math.min(5, pagination.pages) }).map((_, i) => {
                    const page = Math.max(1, filtros.page - 2) + i;
                    if (page > pagination.pages) return null;
                    return (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        className={`px-3 py-1 rounded-lg ${
                          page === filtros.page
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => handlePageChange(filtros.page + 1)}
                    disabled={filtros.page === pagination.pages}
                    className="btn-secondary btn-sm disabled:opacity-50"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
