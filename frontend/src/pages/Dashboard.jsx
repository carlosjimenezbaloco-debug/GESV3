import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import GiaMascota from '../components/GiaMascota';

// Cómo reacciona Gia según el color de la tarjeta
const ANIMO_POR_COLOR = {
  rojo: 'preocupada',
  amarillo: 'atenta',
  azul: 'curiosa',
  verde: 'tranquila'
};

// Última sesión que Gia ya saludó, para celebrar solo al ingresar
let sesionSaludada = null;

export default function Dashboard() {
  const { usuario, token, logout } = useAuth();
  const [saludando, setSaludando] = useState(() => token !== sesionSaludada);
  const [tarjeta, setTarjeta] = useState(null);

  useEffect(() => {
    sesionSaludada = token;
    const espera = setTimeout(() => setSaludando(false), 3200);
    return () => clearTimeout(espera);
  }, [token]);

  const animo = tarjeta ? ANIMO_POR_COLOR[tarjeta.color] : saludando ? 'celebra' : 'tranquila';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-primary-600">Dashboard</h1>
            <p className="text-gray-600">Bienvenido {usuario?.nombre}</p>
          </div>
          <button
            onClick={logout}
            className="btn-secondary"
          >
            Cerrar Sesión
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Gia */}
        <div className="card mb-8 flex items-center gap-4 sm:gap-6">
          <GiaMascota animo={animo} tamano={112} />
          <div className="min-w-0">
            <h2 className="text-xl font-bold text-primary-600">
              {tarjeta ? tarjeta.titulo : `¡Hola${usuario?.nombre ? `, ${usuario.nombre}` : ''}!`}
            </h2>
            <p className="text-gray-600">
              {tarjeta ? tarjeta.mensaje : 'Soy Gia. Toca un indicador y te cuento qué muestra.'}
            </p>
          </div>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard
            titulo="Aprendices en Riesgo"
            valor="24"
            color="rojo"
            icono="⚠️"
            mensaje="Aprendices que necesitan apoyo para no desertar."
            alSenalar={setTarjeta}
          />
          <KPICard
            titulo="Comités Activos"
            valor="5"
            color="amarillo"
            icono="📋"
            mensaje="Comités abiertos que esperan una decisión."
            alSenalar={setTarjeta}
          />
          <KPICard
            titulo="Medidas en Curso"
            valor="18"
            color="azul"
            icono="📝"
            mensaje="Medidas que todavía necesitan seguimiento."
            alSenalar={setTarjeta}
          />
          <KPICard
            titulo="Tasa de Deserción"
            valor="3.2%"
            color="verde"
            icono="📊"
            mensaje="Porcentaje de aprendices que dejaron su formación."
            alSenalar={setTarjeta}
          />
        </div>

        {/* Section: Información del Usuario */}
        <div className="card mb-8">
          <h2 className="text-2xl font-bold mb-4">Tu Información</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-gray-600 text-sm">Email</p>
              <p className="font-semibold">{usuario?.email}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm">Rol</p>
              <p className="font-semibold capitalize">{usuario?.rol?.replace('_', ' ')}</p>
            </div>
          </div>
        </div>

        {/* Section: Módulos disponibles */}
        <div className="card mb-8">
          <h2 className="text-2xl font-bold mb-4">Módulos Disponibles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              to="/aprendices"
              className="card-hover cursor-pointer"
            >
              <h3 className="text-lg font-semibold text-primary-600 mb-2">👥 Aprendices</h3>
              <p className="text-gray-600">Gestión integral de aprendices con búsqueda y filtros</p>
            </Link>
            <div className="card-hover opacity-50 cursor-not-allowed">
              <h3 className="text-lg font-semibold text-gray-400 mb-2">📋 Fichas/Grupos</h3>
              <p className="text-gray-500">Próximamente...</p>
            </div>
            <div className="card-hover opacity-50 cursor-not-allowed">
              <h3 className="text-lg font-semibold text-gray-400 mb-2">📝 Novedades</h3>
              <p className="text-gray-500">Próximamente...</p>
            </div>
            <div className="card-hover opacity-50 cursor-not-allowed">
              <h3 className="text-lg font-semibold text-gray-400 mb-2">📊 Comités</h3>
              <p className="text-gray-500">Próximamente...</p>
            </div>
          </div>
        </div>

        {/* Section: Próximas características */}
        <div className="card">
          <h2 className="text-2xl font-bold mb-4">Roadmap</h2>
          <ul className="space-y-2 text-gray-700">
            <li>✓ Gestión de Aprendices (Sprint 2)</li>
            <li>✓ Fichas/Grupos (Sprint 2)</li>
            <li>⏳ Novedades Académicas y Disciplinarias (Sprint 3)</li>
            <li>⏳ Comités y Citaciones (Sprint 3)</li>
            <li>⏳ Inasistencias con Alertas Automáticas (Sprint 3)</li>
            <li>⏳ Planes de Mejoramiento (Sprint 4)</li>
            <li>⏳ Generación de Reportes (Sprint 4)</li>
          </ul>
        </div>
      </main>
    </div>
  );
}

function KPICard({ titulo, valor, color, icono, mensaje, alSenalar }) {
  const colorClasses = {
    rojo: 'bg-red-50 border-red-200',
    amarillo: 'bg-yellow-50 border-yellow-200',
    verde: 'bg-green-50 border-green-200',
    azul: 'bg-blue-50 border-blue-200'
  };

  const textColorClasses = {
    rojo: 'text-red-700',
    amarillo: 'text-yellow-700',
    verde: 'text-green-700',
    azul: 'text-blue-700'
  };

  return (
    <div
      className={`card border ${colorClasses[color]}`}
      onPointerEnter={() => alSenalar({ titulo, color, mensaje })}
      onPointerLeave={(e) => e.pointerType === 'mouse' && alSenalar(null)}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-gray-600 text-sm font-medium">{titulo}</p>
          <p className={`text-3xl font-bold ${textColorClasses[color]} mt-2`}>
            {valor}
          </p>
        </div>
        <div className="text-3xl">{icono}</div>
      </div>
    </div>
  );
}
