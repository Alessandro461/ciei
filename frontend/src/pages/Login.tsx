import { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const MailIcon = () => (
  <svg className="w-5 h-5 text-zinc-400 group-focus-within:text-zinc-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.206" />
  </svg>
);

const LockIcon = () => (
  <svg className="w-5 h-5 text-zinc-400 group-focus-within:text-zinc-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>
);

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : window.location.origin);

export default function Login() {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [verPassword, setVerPassword] = useState(false);
  const [forgotPasswordModal, setForgotPasswordModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotCargando, setForgotCargando] = useState(false);
  const [forgotMessage, setForgotMessage] = useState({ tipo: '', texto: '', debugLink: '' });
  const navigate = useNavigate();

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) return;

    setForgotCargando(true);
    setForgotMessage({ tipo: '', texto: '', debugLink: '' });

    try {
      const response = await axios.post(`${API_URL}/api/auth/recuperar-password`, {
        correo_institucional: forgotEmail
      });

      setForgotMessage({
        tipo: 'exito',
        texto: response.data.mensaje || 'Se ha enviado un enlace de recuperación a su correo.',
        debugLink: response.data.debugLink || ''
      });
      setForgotEmail('');

    } catch (err: any) {
      setForgotMessage({
        tipo: 'error',
        texto: err.response?.data?.error || 'Error al procesar la solicitud de recuperación.',
        debugLink: ''
      });
    } finally {
      setForgotCargando(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, {
        correo_institucional: correo,
        password: password,
      });

      const usuarioLogueado = response.data.usuario;

      localStorage.setItem('token', response.data.token);
      localStorage.setItem('usuario', JSON.stringify(usuarioLogueado));

      if (usuarioLogueado.rol === 'investigador') {
        navigate('/dashboard');
      } else if (usuarioLogueado.rol === 'revisor') {
        navigate('/revisor');
      } else {
        navigate('/comite');
      }

    } catch (err) {
      setError('Las credenciales ingresadas son incorrectas. Por favor, verifique su correo institucional y contraseña.');
    }
  };

  return (
    <div className="min-h-screen flex font-sans overflow-x-hidden">

      {/* SECCIÓN IZQUIERDA: Estética Institucional */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-zinc-50 to-zinc-100 p-12 flex-col justify-center relative overflow-hidden">

        {/* Logo superior */}
        <div className="absolute top-10 left-10">
          <img
            src="/logo.png"
            alt="Comité Institucional de Ética CIEI"
            className="h-12 object-contain opacity-80"
          />
        </div>

        <div className="z-10 max-w-xl mx-auto w-full">
          {/* Título Principal */}
          <h1 className="text-4xl font-semibold text-zinc-900 leading-tight tracking-tight mb-4">
            Comité Institucional de Ética en Investigación
          </h1>

          <p className="text-base text-zinc-500 leading-relaxed mb-10">
            Sistematizamos y agilizamos la evaluación de protocolos de investigación para proteger la vida, los derechos y la dignidad en estudios con humanos y animales.
          </p>

          {/* Feature bullets */}
          <ul className="space-y-4">
            <li className="flex items-start gap-3">
              <svg className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-sm text-zinc-500">Gestión centralizada de expedientes y protocolos</span>
            </li>
            <li className="flex items-start gap-3">
              <svg className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-sm text-zinc-500">Seguimiento en tiempo real del estado de evaluación</span>
            </li>
            <li className="flex items-start gap-3">
              <svg className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
              </svg>
              <span className="text-sm text-zinc-500">Comunicación directa entre investigadores y revisores</span>
            </li>
          </ul>
        </div>
      </div>

      {/* SECCIÓN DERECHA: Formulario de Login */}
      <div className="w-full lg:w-1/2 flex flex-col p-5 sm:p-8 md:p-12 lg:p-16 bg-white relative overflow-y-auto">

        {/* LOGO CLIKEABLE (Lleva a la página principal) */}
        <div className="w-full max-w-md mx-auto mb-6 sm:mb-8">
          <Link to="/" className="inline-block transition-transform hover:scale-105 active:scale-95">
            <img
              src="/logo.png"
              alt="Comité Institucional de Ética CIEI"
              className="h-14 md:h-16 object-contain"
            />
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto flex-1 flex flex-col justify-center">

          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-zinc-900 tracking-tight">Iniciar Sesión</h2>
            <p className="text-xs font-medium text-zinc-500 mt-1.5 sm:mt-2">Ingrese sus credenciales para acceder a la gestión de sus expedientes.</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-medium p-3 rounded-lg mb-6 flex gap-2 items-start">
              <svg className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">

            {/* Campo: Correo */}
            <div className="relative group">
              <label className="text-xs font-medium text-zinc-500 mb-1.5 block">
                Correo Electrónico
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3 z-10">
                  <MailIcon />
                </div>
                <input
                  type="email"
                  required
                  className="w-full pl-10 pr-4 py-2.5 border border-zinc-200 rounded-lg text-zinc-900 bg-white focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8 outline-none transition-all text-sm placeholder:text-zinc-400"
                  placeholder="ejemplo@unap.edu.pe"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                />
              </div>
            </div>

            {/* Campo: Contrasena */}
            <div className="relative group">
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-xs font-medium text-zinc-500">
                  Contraseña
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotPasswordModal(true);
                    setForgotMessage({ tipo: '', texto: '', debugLink: '' });
                    setForgotEmail('');
                  }}
                  className="text-xs text-zinc-400 hover:text-zinc-700 transition-colors cursor-pointer"
                >
                  ¿Olvidó su clave?
                </button>
              </div>
              <div className="relative flex items-center">
                <div className="absolute left-3 z-10">
                  <LockIcon />
                </div>
                <input
                  type={verPassword ? "text" : "password"}
                  required
                  className="w-full pl-10 pr-12 py-2.5 border border-zinc-200 rounded-lg text-zinc-900 bg-white focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8 outline-none transition-all text-sm placeholder:text-zinc-400"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setVerPassword(!verPassword)}
                  className="absolute right-3 text-zinc-400 hover:text-zinc-600 transition-colors p-1 cursor-pointer flex items-center justify-center"
                  title={verPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {verPassword ? (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18"/></svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                  )}
                </button>
              </div>
            </div>

            {/* BOTONES */}
            <div className="pt-4 space-y-3">
              <button
                type="submit"
                className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-medium py-2.5 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm cursor-pointer"
              >
                <span>Iniciar Sesión</span>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
              </button>

              <button
                type="button"
                onClick={() => navigate('/registro')}
                className="w-full border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-medium py-2.5 px-4 rounded-lg transition-colors text-sm cursor-pointer"
              >
                Registrarse
              </button>
            </div>
          </form>

        </div>
      </div>

      {/* MODAL DE RECUPERACIÓN DE CONTRASEÑA */}
      {forgotPasswordModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-lg border border-zinc-200 max-w-md w-full overflow-hidden animate-fade-in">

            {/* Header del Modal */}
            <div className="border-b border-zinc-100 px-6 py-4 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <span className="text-lg">🔑</span>
                <h3 className="font-semibold text-zinc-900 text-base">Recuperar Contraseña</h3>
              </div>
              <button
                type="button"
                onClick={() => setForgotPasswordModal(false)}
                className="border border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-700 w-8 h-8 rounded-lg flex items-center justify-center transition-colors cursor-pointer text-sm font-medium"
              >
                ✕
              </button>
            </div>

            {/* Cuerpo del Modal */}
            <form onSubmit={handleForgotPasswordSubmit} className="p-6 space-y-4">
              <p className="text-xs text-zinc-500 font-medium leading-relaxed">
                Ingrese su correo electrónico institucional. Le enviaremos un enlace de recuperación para acceder de nuevo.
              </p>

              {/* Alerta del Mensaje */}
              {forgotMessage.texto && (
                <div className={`p-3 rounded-lg border text-sm font-medium flex items-start gap-2.5 ${
                  forgotMessage.tipo === 'exito'
                    ? 'bg-green-50 text-green-700 border-green-200'
                    : 'bg-red-50 text-red-700 border-red-200'
                }`}>
                  <span className="text-sm shrink-0 mt-0.5">
                    {forgotMessage.tipo === 'exito' ? '✅' : '⚠️'}
                  </span>
                  <div className="leading-relaxed flex-grow">
                    {forgotMessage.texto}

                    {forgotMessage.debugLink && (
                      <div className="mt-3 p-3 bg-zinc-900 text-zinc-200 rounded-lg border border-zinc-700 flex flex-col gap-2 font-mono text-[9px] break-all select-all">
                        <strong className="text-yellow-400 font-sans tracking-wide">Enlace de Desarrollo:</strong>
                        <span>{forgotMessage.debugLink}</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Input de Correo */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block">
                  Correo Electrónico Institucional
                </label>
                <input
                  type="email"
                  required
                  disabled={forgotCargando}
                  placeholder="usuario@unap.edu.pe"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full px-3 py-2.5 border border-zinc-200 rounded-lg text-zinc-900 bg-white focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8 outline-none transition-all text-sm placeholder:text-zinc-400 disabled:bg-zinc-50 disabled:text-zinc-400 disabled:cursor-not-allowed"
                />
              </div>

              {/* Boton de Enviar */}
              <button
                type="submit"
                disabled={forgotCargando}
                className={`w-full py-2.5 rounded-lg font-medium text-sm text-white transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                  forgotCargando
                    ? 'bg-zinc-300 cursor-not-allowed text-zinc-500'
                    : 'bg-zinc-900 hover:bg-zinc-800'
                }`}
              >
                {forgotCargando ? 'Enviando...' : 'Enviar Enlace'}
              </button>

              {/* Boton de Cancelar */}
              <button
                type="button"
                onClick={() => setForgotPasswordModal(false)}
                className="w-full border border-zinc-200 hover:bg-zinc-50 text-zinc-600 font-medium py-2.5 rounded-lg transition-colors text-sm cursor-pointer text-center"
              >
                Cerrar Ventana
              </button>

            </form>
          </div>
        </div>
      )}
    </div>
  );
}
