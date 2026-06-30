import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : window.location.origin);

export default function Perfil() {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState({ tipo: '', texto: '' });
  
  const [formData, setFormData] = useState({
    nombres: '',
    apellidos: '',
    dni: '',
    correo_institucional: '',
    telefono: '',
    facultad: '',
    escuela_profesional: '',
    tipo_investigador: 'estudiante_pregrado',
    passwordActual: '',
    passwordNueva: ''
  });

  // Cargar los datos del usuario al entrar a la pantalla
  useEffect(() => {
    const cargarPerfil = async () => {
      try {
        const token = localStorage.getItem('token');
        const userStr = localStorage.getItem('usuario');

        if (!token) {
          navigate('/login');
          return;
        }

        // 1. CARGA RÁPIDA (Desde la memoria del navegador) para que no se vea vacío
        if (userStr) {
          const usuarioLocal = JSON.parse(userStr);
          setFormData(prev => ({
            ...prev,
            nombres: usuarioLocal.nombres || '',
            apellidos: usuarioLocal.apellidos || '',
            dni: usuarioLocal.dni || 'Cargando...',
            correo_institucional: usuarioLocal.correo_institucional || '',
            telefono: usuarioLocal.telefono || '',
            facultad: usuarioLocal.facultad || '',
            escuela_profesional: usuarioLocal.escuela_profesional || '',
            tipo_investigador: usuarioLocal.tipo_investigador || 'estudiante_pregrado'
          }));
        }

        // 2. CONEXIÓN REAL: Pedimos los datos a la ruta corregida "/perfil"
        const res = await axios.get(`${API_URL}/api/usuarios/perfil`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        const perfil = res.data.usuario || res.data.perfil;
        
        // 3. INYECCIÓN: Llenamos el formulario con los datos 100% reales de la BD
        if (perfil) {
          setFormData(prev => ({
            ...prev,
            nombres: perfil.nombres || '',
            apellidos: perfil.apellidos || '',
            dni: perfil.dni || 'No registrado',
            correo_institucional: perfil.correo_institucional || '',
            telefono: perfil.telefono || '',
            facultad: perfil.facultad || '',
            escuela_profesional: perfil.escuela_profesional || '',
            tipo_investigador: perfil.tipo_investigador || 'estudiante_pregrado'
          }));

          // Mantenemos la memoria sincronizada con la base de datos
          localStorage.setItem('usuario', JSON.stringify(perfil));
        }

      } catch (error: any) {
        console.error('Error al conectar con el backend:', error);
        setMensaje({ 
          tipo: 'error', 
          texto: `No se pudo conectar con el servidor (Error ${error.response?.status || 'desconocido'}).` 
        });
      } finally {
        setCargando(false);
      }
    };

    cargarPerfil();
  }, [navigate]);


  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardando(true);
    setMensaje({ tipo: '', texto: '' });

    try {
      const token = localStorage.getItem('token');
      
      // RUTA CORREGIDA PARA GUARDAR: "/perfil"
      const res = await axios.put(`${API_URL}/api/usuarios/perfil`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Actualizamos el localStorage con la info nueva
      const usuarioActualizado = res.data.usuario || res.data.perfil;
      localStorage.setItem('usuario', JSON.stringify(usuarioActualizado));

      setMensaje({ tipo: 'exito', texto: '¡Perfil actualizado correctamente!' });
      
      // Limpiamos las contraseñas
      setFormData(prev => ({ ...prev, passwordActual: '', passwordNueva: '' }));
      
      setTimeout(() => setMensaje({ tipo: '', texto: '' }), 3000);

    } catch (error: any) {
      setMensaje({ 
        tipo: 'error', 
        texto: error.response?.data?.error || 'Error al actualizar el perfil.' 
      });
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <p className="text-zinc-500 text-sm animate-pulse">Cargando perfil institucional...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col pb-12 overflow-x-hidden">
      
      {/* NAVEGACIÓN SUPERIOR UNIFICADA */}
      <nav className="bg-white/90 backdrop-blur-md border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:border-zinc-300 text-sm font-medium px-3 py-1.5 rounded-lg transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
            </svg>
            <span>Volver al Panel Principal</span>
          </Link>
          <span className="text-xs font-medium text-zinc-400">Configuración de Cuenta</span>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 mt-10 w-full flex-1">
        
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-zinc-900">Mi Perfil Institucional</h1>
          <p className="text-sm text-zinc-500 mt-1.5">Mantenga sus datos actualizados. Esta información será utilizada para la emisión oficial de resoluciones del CIEI.</p>
        </div>

        {/* Alertas de Éxito o Error */}
        {mensaje.texto && (
          <div className={`mb-6 p-4 rounded-xl border text-sm flex items-center gap-3 ${
            mensaje.tipo === 'exito'
              ? 'bg-green-50 text-green-700 border-green-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}>
            {mensaje.tipo === 'exito' ? (
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/></svg>
            ) : (
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
            )}
            <span className="font-medium">{mensaje.texto}</span>
          </div>
        )}

        <form onSubmit={manejarEnvio} className="space-y-6">
          
          {/* SECCIÓN 1: Datos Personales */}
          <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
            <h3 className="text-base font-semibold text-zinc-700 border-b border-zinc-100 pb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
              </svg>
              Datos Personales
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block uppercase tracking-wide">Nombres Completos</label>
                <input
                  disabled
                  type="text"
                  value={formData.nombres}
                  className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-zinc-50 text-zinc-400 cursor-not-allowed w-full outline-none"
                  title="Dato bloqueado por seguridad"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block uppercase tracking-wide">Apellidos</label>
                <input
                  disabled
                  type="text"
                  value={formData.apellidos}
                  className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-zinc-50 text-zinc-400 cursor-not-allowed w-full outline-none"
                  title="Dato bloqueado por seguridad"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block uppercase tracking-wide">Documento de Identidad (DNI)</label>
                <input
                  disabled
                  type="text"
                  value={formData.dni}
                  className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-zinc-50 text-zinc-400 cursor-not-allowed w-full outline-none"
                  placeholder="Número de DNI"
                  title="Dato bloqueado por seguridad"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block uppercase tracking-wide">Teléfono / Celular</label>
                <input
                  required
                  type="text"
                  value={formData.telefono}
                  onChange={(e) => setFormData({...formData, telefono: e.target.value})}
                  className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all w-full"
                  placeholder="Ej: 999 888 777"
                />
              </div>
            </div>
            
            <div>
              <label className="text-xs font-medium text-zinc-500 mb-1.5 block uppercase tracking-wide">Correo Institucional</label>
              <input
                required
                type="email"
                value={formData.correo_institucional}
                onChange={(e) => setFormData({...formData, correo_institucional: e.target.value})}
                className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all w-full"
              />
            </div>
          </div>

          {/* SECCIÓN 2: Información Académica */}
          <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
            <h3 className="text-base font-semibold text-zinc-700 border-b border-zinc-100 pb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
              </svg>
              Información Académica
            </h3>
            
            <div>
              <label className="text-xs font-medium text-zinc-500 mb-1.5 block uppercase tracking-wide">Rol en la Universidad</label>
              <select
                value={formData.tipo_investigador}
                onChange={(e) => setFormData({...formData, tipo_investigador: e.target.value})}
                className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all w-full cursor-pointer"
              >
                <option value="estudiante_pregrado">Estudiante de Pregrado</option>
                <option value="estudiante_posgrado">Estudiante de Posgrado</option>
                <option value="docente_investigador">Docente Investigador</option>
                <option value="investigador_externo">Investigador Externo</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block uppercase tracking-wide">Facultad Principal</label>
                <input
                  required
                  type="text"
                  value={formData.facultad}
                  onChange={(e) => setFormData({...formData, facultad: e.target.value})}
                  className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all w-full"
                  placeholder="Ej: Ingeniería Estadística"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block uppercase tracking-wide">Escuela Profesional / Programa</label>
                <input
                  required
                  type="text"
                  value={formData.escuela_profesional}
                  onChange={(e) => setFormData({...formData, escuela_profesional: e.target.value})}
                  className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all w-full"
                  placeholder="Ej: Estadística e Informática"
                />
              </div>
            </div>
          </div>

          {/* SECCIÓN 3: Seguridad */}
          <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
            <h3 className="text-base font-semibold text-zinc-700 border-b border-zinc-100 pb-3 flex items-center gap-2">
              <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
              </svg>
              Seguridad y Contraseña
            </h3>
            
            <p className="text-xs font-medium text-zinc-400">Solo llene estos campos si desea cambiar su contraseña actual. De lo contrario, déjelos en blanco.</p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block uppercase tracking-wide">Contraseña Actual</label>
                <input
                  type="password"
                  value={formData.passwordActual}
                  onChange={(e) => setFormData({...formData, passwordActual: e.target.value})}
                  className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all w-full"
                  placeholder="••••••••"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block uppercase tracking-wide">Nueva Contraseña</label>
                <input
                  type="password"
                  value={formData.passwordNueva}
                  onChange={(e) => setFormData({...formData, passwordNueva: e.target.value})}
                  className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-white text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all w-full"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          {/* Botón Guardar */}
          <div className="flex justify-end pt-2">
            <button 
              type="submit" 
              disabled={guardando}
              className={`flex items-center gap-2 px-8 py-2.5 rounded-lg font-medium text-sm text-white transition-colors ${
                guardando ? 'bg-zinc-400 cursor-not-allowed' : 'bg-zinc-900 hover:bg-zinc-800'
              }`}
            >
              {guardando ? 'Guardando cambios...' : 'Guardar Perfil'}
              {!guardando && (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/>
                </svg>
              )}
            </button>
          </div>

        </form>
      </main>
    </div>
  );
}