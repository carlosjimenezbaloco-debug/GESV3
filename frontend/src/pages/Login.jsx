import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import GiaMascota from '../components/GiaMascota';

export default function Login() {
  const [email, setEmail] = useState('admin@gestion-aprendices.local');
  const [password, setPassword] = useState('admin123');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [campo, setCampo] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCargando(true);
    setError('');
    setCampo(''); // al deshabilitarse, el campo no siempre avisa que perdió el foco

    const resultado = await login(email, password);

    if (resultado.success) {
      navigate('/');
    } else {
      setError(resultado.error);
    }

    setCargando(false);
  };

  const animo = cargando
    ? 'pensando'
    : campo === 'password'
      ? 'clave'
      : campo === 'email'
        ? 'curiosa'
        : error
          ? 'preocupada'
          : 'tranquila';

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Logo / Header */}
        <div className="text-center mb-8">
          <GiaMascota animo={animo} tamano={176} className="mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-white mb-2">GIA</h1>
          <p className="text-primary-100">
            Gestión Integral de Aprendices - SENA
          </p>
        </div>

        {/* Card de Login */}
        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Correo Electrónico
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setCampo('email')}
                onBlur={() => setCampo('')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="tu@correo.com"
                disabled={cargando}
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Contraseña
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onFocus={() => setCampo('password')}
                onBlur={() => setCampo('')}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="••••••••"
                disabled={cargando}
              />
            </div>

            {/* Error */}
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-sm text-red-600">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={cargando}
              className="w-full btn-primary py-3 font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {cargando ? 'Iniciando sesión...' : 'Iniciar Sesión'}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 pt-6 border-t border-gray-200 text-center text-sm text-gray-600">
            <p>Demo: admin@gestion-aprendices.local</p>
            <p>Password: admin123</p>
          </div>
        </div>
      </div>
    </div>
  );
}
