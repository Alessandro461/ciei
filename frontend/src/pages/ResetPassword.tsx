import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : window.location.origin);

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });

  useEffect(() => {
    if (!token) {
      setMensaje({
        tipo: 'error',
        texto: 'Falta el token de seguridad. Solicite un nuevo enlace de recuperación.'
      });
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    if (password !== confirmarPassword) {
      setMensaje({ tipo: 'error', texto: 'Las contraseñas no coinciden.' });
      return;
    }

    // Validación de complejidad de contraseña (mínimo 8 caracteres, al menos 1 letra y 1 número)
    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
    if (!passwordRegex.test(password)) {
      setMensaje({ 
        tipo: 'error', 
        texto: 'La contraseña debe tener al menos 8 caracteres y contener letras y números.' 
      });
      return;
    }

    setCargando(true);
    setMensaje({ tipo: '', texto: '' });

    try {
      const response = await axios.post(`${API_URL}/api/auth/restablecer-password`, {
        token,
        password
      });

      setMensaje({ tipo: 'exito', texto: response.data.mensaje || 'Contraseña restablecida con éxito.' });
      setPassword('');
      setConfirmarPassword('');

      setTimeout(() => {
        navigate('/login');
      }, 3000);

    } catch (error: any) {
      setMensaje({
        tipo: 'error',
        texto: error.response?.data?.error || 'Error al restablecer la contraseña.'
      });
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4 font-sans">
      <div className="bg-white border border-zinc-200 rounded-2xl p-8 w-full max-w-md shadow-sm">

        {/* Cabecera del Logo */}
        <div className="text-center mb-8">
          <img
            src="/logo.png"
            alt="CIEI UNA Puno"
            className="h-14 mx-auto mb-4 object-contain"
          />
          <h2 className="text-xl font-semibold text-zinc-900">Restablecer Contraseña</h2>
          <p className="text-sm text-zinc-500 mt-1">Ingrese sus nuevas credenciales de acceso</p>
        </div>

        {/* Alertas */}
        {mensaje.texto && (
          <div className={`mb-6 p-3 rounded-lg border text-sm font-medium flex gap-2 items-start ${
            mensaje.tipo === 'exito'
              ? 'bg-green-50 border-green-200 text-green-700'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}>
            <span className="shrink-0 mt-0.5">
              {mensaje.tipo === 'exito' ? (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              )}
            </span>
            <div className="leading-relaxed">{mensaje.texto}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Campo: Nueva Contraseña */}
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">
              Nueva Contraseña
            </label>
            <input
              type="password"
              required
              disabled={!token || cargando}
              placeholder="Mínimo 8 caracteres (letras y números)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 border border-zinc-200 rounded-lg text-sm bg-white text-zinc-900 outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8 transition-all placeholder:text-zinc-400 disabled:bg-zinc-50 disabled:text-zinc-400 disabled:cursor-not-allowed"
            />
          </div>

          {/* Campo: Confirmar Contraseña */}
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">
              Confirmar Nueva Contraseña
            </label>
            <input
              type="password"
              required
              disabled={!token || cargando}
              placeholder="Repita la nueva contraseña"
              value={confirmarPassword}
              onChange={(e) => setConfirmarPassword(e.target.value)}
              className="w-full px-3 py-2.5 border border-zinc-200 rounded-lg text-sm bg-white text-zinc-900 outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8 transition-all placeholder:text-zinc-400 disabled:bg-zinc-50 disabled:text-zinc-400 disabled:cursor-not-allowed"
            />
          </div>

          <button
            type="submit"
            disabled={!token || cargando}
            className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 ${
              !token || cargando
                ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed'
                : 'bg-zinc-900 hover:bg-zinc-800 text-white'
            }`}
          >
            {cargando ? 'Restableciendo...' : 'Guardar Nueva Contraseña'}
          </button>
        </form>

        <div className="mt-5 pt-4 border-t border-zinc-100 text-center">
          <Link
            to="/login"
            className="text-sm text-zinc-500 hover:text-zinc-800 transition-colors flex items-center justify-center gap-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
            <span>Regresar al Inicio de Sesión</span>
          </Link>
        </div>

      </div>
    </div>
  );
}
