import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import NuevoExpedienteModal from '../components/NuevoExpedienteModal';
import NotificacionesMenu from '../components/NotificacionesMenu';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : window.location.origin);

interface Solicitud {
  id: number;
  numero_expediente: string;
  tipo_investigacion: string;
  titulo_proyecto: string;
  estado_actual: string;
  created_at: string;
  comentarios_comite?: string;
}

export default function Dashboard() {
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [usuario, setUsuario] = useState<{ nombres: string; apellidos: string; rol: string } | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [citasPendientes, setCitasPendientes] = useState<any[]>([]);
  const navigate = useNavigate();

  const cargarExpedientes = async () => {
    const token = localStorage.getItem('token');
    try {
      const respuesta = await axios.get(`${API_URL}/api/solicitudes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSolicitudes(respuesta.data.solicitudes);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      localStorage.clear();
      navigate('/login');
    }
  };

  const cargarCitasActivas = async () => {
    const token = localStorage.getItem('token');
    try {
      const respuesta = await axios.get(`${API_URL}/api/solicitudes/citas/activas`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setCitasPendientes(respuesta.data.citas || []);
    } catch (error) {
      console.error('Error al cargar citas activas:', error);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('usuario');

    if (!token) {
      navigate('/login');
      return;
    }
    
    if (userStr) setUsuario(JSON.parse(userStr));
    cargarExpedientes();
    cargarCitasActivas();
  }, [navigate]);

  const cerrarSesion = () => {
    localStorage.clear();
    navigate('/login');
  };

  // Calculadora de Progreso Visual
  const obtenerProgreso = (estado: string) => {
    switch (estado.toLowerCase()) {
      case 'borrador':   return { p: 20,  label: 'Borrador',              badge: 'bg-zinc-100 text-zinc-500 border-zinc-200' };
      case 'enviado':    return { p: 40,  label: 'Enviado a Comité',      badge: 'bg-blue-50 text-blue-600 border-blue-100' };
      case 'en_revision':return { p: 60,  label: 'En Evaluación',         badge: 'bg-blue-50 text-blue-600 border-blue-100' };
      case 'observado':  return { p: 60,  label: 'Requiere Subsanación',  badge: 'bg-amber-50 text-amber-600 border-amber-100' };
      case 'subsanado':  return { p: 80,  label: 'Subsanación en Revisión',badge: 'bg-teal-50 text-teal-600 border-teal-100' };
      case 'aprobado':   return { p: 100, label: 'Aprobado',              badge: 'bg-green-50 text-green-600 border-green-100' };
      case 'rechazado':  return { p: 100, label: 'Rechazado',             badge: 'bg-red-50 text-red-600 border-red-100' };
      default:           return { p: 0,   label: 'Desconocido',           badge: 'bg-zinc-100 text-zinc-400 border-zinc-200' };
    }
  };

  const obtenerTextoBoton = (estado: string) => {
    switch (estado.toLowerCase()) {
      case 'borrador': return 'Continuar edición';
      case 'observado': return 'Subsanar ahora';
      case 'aprobado': return 'Descargar Resolución';
      default: return 'Ver expediente';
    }
  };

  // Calcular KPIs del Investigador
  const kpis = {
    total: solicitudes.length,
    aprobados: solicitudes.filter(s => s.estado_actual === 'aprobado').length,
    observados: solicitudes.filter(s => s.estado_actual === 'observado').length,
    enRevision: solicitudes.filter(s => ['enviado', 'en_revision', 'subsanado'].includes(s.estado_actual)).length
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans flex flex-col overflow-x-hidden">

      {/* NAVEGACIÓN SUPERIOR */}
      <nav className="bg-white/90 backdrop-blur-md border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 sm:w-8 sm:h-8 bg-zinc-900 rounded-lg flex items-center justify-center text-white font-semibold text-sm">U</div>
            <span className="font-semibold text-zinc-900 text-sm">CIEI <span className="font-normal text-zinc-400 hidden sm:inline">| Panel Investigador</span></span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-xs text-zinc-500 hidden sm:block border-r border-zinc-200 pr-3">
              <span className="font-medium text-zinc-900">{usuario?.nombres} {usuario?.apellidos}</span>
            </span>

            <NotificacionesMenu />

            <button
              onClick={() => navigate('/perfil')}
              className="border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:border-zinc-300 text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
              <span className="hidden sm:inline">Mi Perfil</span>
            </button>

            <button
              onClick={cerrarSesion}
              className="border border-zinc-200 text-zinc-500 hover:bg-red-50 hover:border-red-200 hover:text-red-600 text-sm font-medium px-3 py-2 rounded-lg transition-colors cursor-pointer"
              title="Cerrar Sesión"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-10 flex-1 w-full space-y-6 sm:space-y-8">

        {/* ENCABEZADO */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-200 pb-6">
          <div>
            <h1 className="text-2xl font-semibold text-zinc-900 tracking-tight">Bandeja de Expedientes</h1>
            <p className="text-sm text-zinc-500 mt-1">Gestione y envíe sus protocolos científicos para revisión bioética.</p>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium py-2 px-4 rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/></svg>
            Nuevo Expediente
          </button>
        </div>

        {/* BANNER DE CITAS PENDIENTES */}
        {citasPendientes.length > 0 && (
          <div className="space-y-3">
            {citasPendientes.map((cita) => (
              <div
                key={cita.id}
                onClick={() => navigate(`/expediente/${cita.solicitud_id}`)}
                className="bg-amber-50/50 border border-amber-200 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-sm hover:border-amber-300 transition-all cursor-pointer"
              >
                <div className="flex items-start gap-3">
                  <span className="text-base shrink-0 mt-0.5">⚠️</span>
                  <div>
                    <h4 className="text-[10px] font-bold text-amber-700 uppercase tracking-wider">Cita Presencial Programada</h4>
                    <p className="text-xs text-amber-850 font-medium mt-1 leading-relaxed">
                      El Comité solicita su presencia física para tratar observaciones del proyecto <b>"{cita.titulo_proyecto}"</b>.
                    </p>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-amber-700 mt-2 font-medium">
                      <span>📅 <b>Fecha:</b> {new Date(cita.fecha_hora).toLocaleString('es-PE', { timeZone: 'America/Lima' })}</span>
                      <span>📍 <b>Lugar:</b> {cita.lugar}</span>
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-amber-700 bg-white border border-amber-200 px-3 py-1.5 rounded-lg transition-colors shrink-0">
                  Ver Expediente ➔
                </span>
              </div>
            ))}
          </div>
        )}

        {/* TARJETAS KPI */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {/* Total */}
          <div className="bg-white border border-zinc-100 rounded-xl p-5 flex items-center gap-3 sm:gap-4">
            <div className="w-9 h-9 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            </div>
            <div>
              <span className="text-xs font-medium uppercase text-zinc-400 tracking-wide block mt-0.5">Total de Trámites</span>
              <span className="text-3xl font-semibold text-zinc-900">{kpis.total}</span>
            </div>
          </div>
          {/* Aprobados */}
          <div className="bg-white border border-zinc-100 rounded-xl p-5 flex items-center gap-3 sm:gap-4">
            <div className="w-9 h-9 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <div>
              <span className="text-xs font-medium uppercase text-zinc-400 tracking-wide block mt-0.5">Certificados</span>
              <span className="text-3xl font-semibold text-zinc-900">{kpis.aprobados}</span>
            </div>
          </div>
          {/* Observados */}
          <div className="bg-white border border-zinc-100 rounded-xl p-5 flex items-center gap-3 sm:gap-4">
            <div className="w-9 h-9 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
            </div>
            <div>
              <span className="text-xs font-medium uppercase text-zinc-400 tracking-wide block mt-0.5">Con Observación</span>
              <span className="text-3xl font-semibold text-zinc-900">{kpis.observados}</span>
            </div>
          </div>
          {/* En revisión */}
          <div className="bg-white border border-zinc-100 rounded-xl p-5 flex items-center gap-3 sm:gap-4">
            <div className="w-9 h-9 rounded-lg bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 shrink-0">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
            </div>
            <div>
              <span className="text-xs font-medium uppercase text-zinc-400 tracking-wide block mt-0.5">En Evaluación</span>
              <span className="text-3xl font-semibold text-zinc-900">{kpis.enRevision}</span>
            </div>
          </div>
        </div>

        {/* LISTA DE EXPEDIENTES */}
        <div className="space-y-3">
          {solicitudes.length === 0 ? (
            <div className="bg-white rounded-xl p-16 text-center border border-zinc-200">
              <div className="flex flex-col items-center justify-center text-zinc-400">
                <div className="w-14 h-14 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-center mb-4">
                  <svg className="w-7 h-7 text-zinc-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                </div>
                <p className="text-sm font-semibold text-zinc-700">Sin Expedientes Registrados</p>
                <p className="text-xs text-zinc-400 mt-1">Comience creando su primer protocolo de investigación.</p>
              </div>
            </div>
          ) : (
            solicitudes.map((sol) => {
              const progreso = obtenerProgreso(sol.estado_actual);
              const esObservado = sol.estado_actual === 'observado';

              return (
                <div
                  key={sol.id}
                  className="bg-white p-4 sm:p-5 rounded-xl border border-zinc-200 hover:shadow-sm hover:border-zinc-300 transition-all duration-200"
                >
                  {/* Fila superior: número, tipo, título */}
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-medium text-zinc-700 bg-zinc-100 px-2.5 py-0.5 rounded-full border border-zinc-200">
                          #{sol.numero_expediente || sol.id}
                        </span>
                        <span className="text-xs font-medium text-zinc-400 bg-zinc-50 border border-zinc-200 px-2.5 py-0.5 rounded-full">
                          {sol.tipo_investigacion ? sol.tipo_investigacion.replace('_', ' ') : 'No especificado'}
                        </span>
                        {/* Badge de estado */}
                        <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${progreso.badge}`}>
                          {progreso.label}
                        </span>
                      </div>
                      <h4 className="font-semibold text-zinc-900 text-sm sm:text-base leading-snug line-clamp-2" title={sol.titulo_proyecto}>
                        {sol.titulo_proyecto || 'Sin título'}
                      </h4>
                    </div>

                    {/* Botón alineado a la derecha */}
                    <button
                      onClick={() => navigate(`/expediente/${sol.id}`)}
                      className="shrink-0 bg-zinc-900 hover:bg-zinc-800 text-white px-3.5 py-2 rounded-lg transition-colors inline-flex items-center gap-1.5 font-medium text-sm cursor-pointer whitespace-nowrap"
                    >
                      <span className="hidden sm:inline">{obtenerTextoBoton(sol.estado_actual)}</span>
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
                    </button>
                  </div>

                  {/* Alerta de observaciones */}
                  {esObservado && sol.comentarios_comite && (
                    <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-xs text-amber-800 flex items-start gap-2 mb-3">
                      <svg className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>
                      <div>
                        <strong className="block mb-0.5 text-xs font-semibold text-amber-700">Observaciones del Comité:</strong>
                        <span className="leading-relaxed">{sol.comentarios_comite}</span>
                      </div>
                    </div>
                  )}

                  {/* Barra de progreso */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-400">Progreso del trámite</span>
                      <span className="text-zinc-500 font-medium">{progreso.p}%</span>
                    </div>
                    <div className="h-1 w-full bg-zinc-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-zinc-400 transition-all duration-700 ease-out rounded-full"
                        style={{ width: `${progreso.p}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <NuevoExpedienteModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSuccess={cargarExpedientes} />
      </main>
    </div>
  );
}