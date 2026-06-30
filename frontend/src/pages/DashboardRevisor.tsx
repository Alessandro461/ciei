import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : window.location.origin);

interface ExpedienteAsignado {
  id: number;
  numero_expediente: string;
  titulo_proyecto: string;
  nombres: string; // Investigador
  apellidos: string;
  facultad: string;
  tipo_investigacion: string;
  estado_actual: string;
  created_at: string;
  fecha_limite?: string;
}

function SemaforoBadge({ fechaLimite }: { fechaLimite: string | undefined | null }) {
  if (!fechaLimite) {
    return <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-zinc-100 text-zinc-500 border border-zinc-200">-</span>;
  }

  const limite = new Date(fechaLimite);
  const hoy = new Date();
  const diffTime = limite.getTime() - hoy.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  let color = 'bg-green-50 text-green-700 border border-green-200';
  let label = `A tiempo (${diffDays} d)`;

  if (diffDays < 0) {
    color = 'bg-red-50 text-red-700 border border-red-200';
    label = `Vencido (${Math.abs(diffDays)} d)`;
  } else if (diffDays < 5) {
    color = 'bg-amber-50 text-amber-700 border border-amber-200';
    label = `Próx. vencer (${diffDays} d)`;
  }

  return (
    <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${color}`}>
      ⏳ {label}
    </span>
  );
}

export default function DashboardRevisor() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState<{ nombres: string; apellidos: string; rol: string } | null>(null);
  const [expedientes, setExpedientes] = useState<ExpedienteAsignado[]>([]);
  const [cargando, setCargando] = useState(true);
  
  // Control del Menú Lateral
  const [vistaActiva, setVistaActiva] = useState<'inicio' | 'pendientes' | 'subsanaciones' | 'historial'>('inicio');
  const [sidebarAbierto, setSidebarAbierto] = useState(false);

  const cargarEstadoSeguridad = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };

      // Cargar Perfil Actualizado
      const resPerfil = await axios.get(`${API_URL}/api/usuarios/perfil`, { headers });
      const user = resPerfil.data.usuario;
      setUsuario(user);
    } catch (error) {
      console.error('Error al cargar perfil del revisor:', error);
    }
  };

  const cargarBandejaRevisor = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        navigate('/login');
        return;
      }

      await cargarEstadoSeguridad();

      const respuesta = await axios.get(`${API_URL}/api/solicitudes/comite/todas`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Filtramos estados válidos para el revisor (Ocultamos borradores, peajes o enviados sin asignar)
      const validos = respuesta.data.solicitudes.filter(
        (s: ExpedienteAsignado) => s.estado_actual !== 'borrador' && s.estado_actual !== 'enviado'
      );
      setExpedientes(validos);
    } catch (error) {
      console.error('Error al cargar expedientes del revisor:', error);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarBandejaRevisor();
  }, [navigate]);



  const cerrarSesion = () => {
    localStorage.clear();
    navigate('/login');
  };

  // ==========================================
  // CALCULADORA DE KPIs (Estadísticas)
  // ==========================================
  const kpis = {
    pendientes: expedientes.filter(e => e.estado_actual === 'en_revision').length,
    subsanaciones: expedientes.filter(e => e.estado_actual === 'subsanado').length,
    observados: expedientes.filter(e => e.estado_actual === 'observado').length,
    revisados: expedientes.filter(e => e.estado_actual === 'aprobado' || e.estado_actual === 'rechazado').length,
  };

  // Filtrado dinámico según la opción del menú seleccionada
  const expedientesMostrados = expedientes.filter(e => {
    if (vistaActiva === 'pendientes') return e.estado_actual === 'en_revision';
    if (vistaActiva === 'subsanaciones') return e.estado_actual === 'subsanado';
    if (vistaActiva === 'historial') return ['aprobado', 'observado', 'rechazado'].includes(e.estado_actual);
    return true; // 'inicio' muestra todos
  });

  const formatearFecha = (fecha: string) => {
    return new Date(fecha).toLocaleDateString('es-PE', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const obtenerEstiloEstado = (estado: string) => {
    switch (estado.toLowerCase()) {
      case 'en_revision': return 'bg-blue-50 text-blue-700 border border-blue-200';
      case 'observado':   return 'bg-amber-50 text-amber-700 border border-amber-200';
      case 'subsanado':   return 'bg-teal-50 text-teal-700 border border-teal-200';
      case 'aprobado':    return 'bg-green-50 text-green-700 border border-green-200';
      case 'rechazado':   return 'bg-red-50 text-red-700 border border-red-200';
      default:            return 'bg-zinc-100 text-zinc-600 border border-zinc-200';
    }
  };

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <p className="text-zinc-500 text-sm">Cargando panel de evaluación...</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-zinc-50 font-sans overflow-hidden">
      
      {/* Overlay para cerrar sidebar en móvil */}
      {sidebarAbierto && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setSidebarAbierto(false)}></div>
      )}

      {/* ========================================== */}
      {/* MENÚ DEL REVISOR (SIDEBAR) */}
      {/* ========================================== */}
      <aside className={`fixed lg:relative w-64 bg-white border-r border-zinc-200 flex flex-col z-30 shrink-0 h-full transition-transform duration-300 lg:translate-x-0 ${
        sidebarAbierto ? 'translate-x-0' : '-translate-x-full'
      }`}>
        
        {/* Logo area */}
        <div className="h-16 flex items-center gap-3 px-5 border-b border-zinc-100 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center text-white text-sm font-semibold">C</div>
          <div>
            <h2 className="text-zinc-900 font-semibold text-sm leading-tight">CIEI Panel</h2>
            <p className="text-[10px] text-zinc-400 tracking-wide">Módulo del Revisor</p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mb-2">Panel Principal</p>
          
          <button
            onClick={() => setVistaActiva('inicio')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left ${
              vistaActiva === 'inicio'
                ? 'bg-zinc-100 text-zinc-900 font-semibold'
                : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
            }`}
          >
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"/></svg>
            Dashboard
          </button>
          
          <button
            onClick={() => setVistaActiva('pendientes')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left ${
              vistaActiva === 'pendientes'
                ? 'bg-zinc-100 text-zinc-900 font-semibold'
                : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
            }`}
          >
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
            Expedientes Asignados
            {kpis.pendientes > 0 && (
              <span className="ml-auto text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">{kpis.pendientes}</span>
            )}
          </button>

          <button
            onClick={() => setVistaActiva('subsanaciones')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left ${
              vistaActiva === 'subsanaciones'
                ? 'bg-zinc-100 text-zinc-900 font-semibold'
                : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
            }`}
          >
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
            Subsanaciones
            {kpis.subsanaciones > 0 && (
              <span className="ml-auto text-xs font-medium bg-teal-50 text-teal-700 border border-teal-200 px-2 py-0.5 rounded-full">{kpis.subsanaciones}</span>
            )}
          </button>

          <p className="px-3 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 mt-5 mb-2">Histórico</p>
          
          <button
            onClick={() => setVistaActiva('historial')}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors w-full text-left ${
              vistaActiva === 'historial'
                ? 'bg-zinc-100 text-zinc-900 font-semibold'
                : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900'
            }`}
          >
            <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"/></svg>
            Dictámenes Emitidos
          </button>
        </nav>

        {/* Perfil Inferior */}
        <div className="p-4 border-t border-zinc-100 shrink-0">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-8 rounded-full bg-zinc-200 flex items-center justify-center text-sm font-semibold text-zinc-700 shrink-0">
              {usuario?.nombres.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-zinc-900 truncate">{usuario?.nombres} {usuario?.apellidos}</p>
              <p className="text-xs text-zinc-400 truncate capitalize">{usuario?.rol}</p>
            </div>
          </div>
          <button
            onClick={cerrarSesion}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:border-zinc-300 text-sm font-medium transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* ========================================== */}
      {/* CONTENIDO PRINCIPAL (DASHBOARD) */}
      {/* ========================================== */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative min-w-0">
        
        <header className="h-14 sm:h-16 bg-white border-b border-zinc-200 flex items-center justify-between px-4 sm:px-6 shrink-0 z-10 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {/* Botón hamburguesa móvil */}
            <button
              onClick={() => setSidebarAbierto(!sidebarAbierto)}
              className="lg:hidden p-2 rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50 transition-colors shrink-0"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"/></svg>
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-semibold text-zinc-900 truncate">
                {vistaActiva === 'inicio' ? 'Resumen de Auditoría' : 
                 vistaActiva === 'pendientes' ? 'Expedientes Pendientes de Revisión' : 
                 vistaActiva === 'subsanaciones' ? 'Control de Subsanaciones' : 'Historial de Dictámenes Emitidos'}
              </h1>
              <p className="text-xs text-zinc-400 mt-0.5 hidden sm:block">Plataforma de Evaluación</p>
            </div>
          </div>
          
          <button className="relative p-2 border border-zinc-200 rounded-lg text-zinc-400 hover:bg-zinc-50 hover:text-zinc-600 transition-colors">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/></svg>
            {kpis.subsanaciones > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border border-white"></span>}
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-zinc-50">
          
          {/* INDICADORES (Solo visibles en Inicio) */}
          {vistaActiva === 'inicio' && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              
              <div
                onClick={() => setVistaActiva('pendientes')}
                className="bg-white border border-zinc-100 rounded-xl p-5 cursor-pointer hover:border-zinc-300 hover:shadow-sm transition-all"
              >
                <p className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Pendientes</p>
                <p className="text-3xl font-semibold text-zinc-900 mt-1">{kpis.pendientes}</p>
              </div>

              <div
                onClick={() => setVistaActiva('subsanaciones')}
                className="bg-white border border-zinc-100 rounded-xl p-5 cursor-pointer hover:border-zinc-300 hover:shadow-sm transition-all"
              >
                <p className="text-xs font-medium text-zinc-400 uppercase tracking-wide flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-teal-500"></span>
                  Subsanaciones
                </p>
                <p className="text-3xl font-semibold text-zinc-900 mt-1">{kpis.subsanaciones}</p>
              </div>

              <div
                onClick={() => setVistaActiva('historial')}
                className="bg-white border border-zinc-100 rounded-xl p-5 cursor-pointer hover:border-zinc-300 hover:shadow-sm transition-all"
              >
                <p className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Observados</p>
                <p className="text-3xl font-semibold text-zinc-900 mt-1">{kpis.observados}</p>
              </div>

              <div
                onClick={() => setVistaActiva('historial')}
                className="bg-white border border-zinc-100 rounded-xl p-5 cursor-pointer hover:border-zinc-300 hover:shadow-sm transition-all"
              >
                <p className="text-xs font-medium text-zinc-400 uppercase tracking-wide">Revisados</p>
                <p className="text-3xl font-semibold text-zinc-900 mt-1">{kpis.revisados}</p>
              </div>

            </div>
          )}

          {/* TABLA PRINCIPAL DE EXPEDIENTES */}
          <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
              <h2 className="text-base font-semibold text-zinc-900">
                Lista de Proyectos {vistaActiva === 'inicio' ? 'Asignados' : ''}
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-zinc-100">
                <thead className="bg-zinc-50">
                  <tr>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Nº Expediente</th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Investigador</th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Facultad / Tipo</th>
                    <th className="px-5 py-3 text-left text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Fecha Ingreso</th>
                    <th className="px-5 py-3 text-center text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Estado</th>
                    <th className="px-5 py-3 text-center text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">SLA / Límite</th>
                    <th className="px-5 py-3 text-right text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 bg-white">
                  {expedientesMostrados.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-5 py-16 text-center">
                        <div className="flex flex-col items-center justify-center text-zinc-400">
                          <svg className="w-10 h-10 mb-3 text-zinc-200" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                          <p className="text-sm font-medium text-zinc-600 mb-1">Bandeja Vacía</p>
                          <p className="text-xs text-zinc-400">No hay expedientes en esta categoría en este momento.</p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    expedientesMostrados.map((sol) => (
                      <tr key={sol.id} className="hover:bg-zinc-50 transition-colors">
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="text-sm font-medium text-zinc-900">{sol.numero_expediente}</span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="text-sm font-medium text-zinc-900 line-clamp-1 mb-0.5" title={sol.titulo_proyecto}>{sol.titulo_proyecto || 'Sin Título'}</div>
                          <div className="text-xs text-zinc-400 flex items-center gap-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/></svg>
                            {sol.nombres} {sol.apellidos}
                          </div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="text-sm text-zinc-700">{sol.facultad || '---'}</div>
                          <div className="text-xs text-zinc-400 mt-0.5">{sol.tipo_investigacion?.replace('_', ' ')}</div>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-sm text-zinc-600">
                          {formatearFecha(sol.created_at)}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-center">
                          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${obtenerEstiloEstado(sol.estado_actual)}`}>
                            {sol.estado_actual.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-center">
                          <SemaforoBadge fechaLimite={sol.fecha_limite} />
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-right">
                          <button
                            onClick={() => navigate(`/comite/evaluar/${sol.id}`)}
                            className={`px-4 py-2 rounded-lg transition-colors inline-flex items-center gap-1.5 text-sm font-medium active:scale-95 ${
                              sol.estado_actual === 'subsanado'
                                ? 'bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200'
                                : sol.estado_actual === 'aprobado' || sol.estado_actual === 'rechazado'
                                ? 'border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:border-zinc-300'
                                : 'bg-zinc-900 hover:bg-zinc-800 text-white'
                            }`}
                          >
                            <span>
                              {sol.estado_actual === 'subsanado' ? 'Revisar Corrección' : 
                               ['aprobado', 'rechazado', 'observado'].includes(sol.estado_actual) ? 'Ver Dictamen' : 
                               'Iniciar Evaluación'}
                            </span>
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </main>


    </div>
  );
}