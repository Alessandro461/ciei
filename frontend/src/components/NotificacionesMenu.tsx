import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : window.location.origin);

interface Notificacion {
  id: number;
  titulo: string;
  mensaje: string;
  leido: boolean;
  tipo: string;
  enlace: string;
  created_at: string;
}

export default function NotificacionesMenu() {
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const token = localStorage.getItem('token');

  const cargarNotificaciones = async () => {
    if (!token) return;
    try {
      const response = await axios.get(`${API_URL}/api/usuarios/notificaciones`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotificaciones(response.data.notificaciones || []);
    } catch (error) {
      console.error('Error al cargar notificaciones:', error);
    }
  };

  useEffect(() => {
    cargarNotificaciones();
    // Poll every 30 seconds for new notifications
    const interval = setInterval(cargarNotificaciones, 30005);
    return () => clearInterval(interval);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notificaciones.filter(n => !n.leido).length;

  const handleMarcarLeida = async (notif: Notificacion) => {
    if (!token) return;
    try {
      if (!notif.leido) {
        await axios.put(`${API_URL}/api/usuarios/notificaciones/${notif.id}/leer`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setNotificaciones(prev =>
          prev.map(n => (n.id === notif.id ? { ...n, leido: true } : n))
        );
      }
      setIsOpen(false);
      if (notif.enlace) {
        navigate(notif.enlace);
      }
    } catch (error) {
      console.error('Error al marcar notificación como leída:', error);
    }
  };

  const handleMarcarTodasLeidas = async () => {
    if (!token) return;
    try {
      await axios.put(`${API_URL}/api/usuarios/notificaciones/leer-todas`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setNotificaciones(prev => prev.map(n => ({ ...n, leido: true })));
    } catch (error) {
      console.error('Error al marcar todas como leídas:', error);
    }
  };

  const getIcon = (tipo: string) => {
    switch (tipo) {
      case 'cita': return '📅';
      case 'dictamen': return '⚖️';
      case 'asignacion': return '📋';
      case 'subsanacion': return '✏️';
      default: return '🔔';
    }
  };

  const formatearFecha = (fechaStr: string) => {
    try {
      const fecha = new Date(fechaStr);
      return fecha.toLocaleString('es-PE', {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return '';
    }
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Botón de Campana */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-lg text-zinc-550 hover:text-zinc-800 hover:bg-zinc-50 transition-colors focus:outline-none cursor-pointer border border-transparent hover:border-zinc-200 flex items-center justify-center"
        title="Notificaciones"
      >
        <svg
          className="w-5 h-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
          />
        </svg>

        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-450 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
          </span>
        )}
      </button>

      {/* Menú Flotante */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-zinc-200 shadow-lg py-1 z-[99] origin-top-right divide-y divide-zinc-150">
          {/* Header */}
          <div className="px-4 py-2.5 flex items-center justify-between">
            <span className="text-sm font-semibold text-zinc-850">Notificaciones</span>
            {unreadCount > 0 && (
              <button
                onClick={handleMarcarTodasLeidas}
                className="text-[11px] font-semibold text-zinc-500 hover:text-zinc-800 transition-colors cursor-pointer"
              >
                Marcar todas como leídas
              </button>
            )}
          </div>

          {/* Listado */}
          <div className="max-h-80 overflow-y-auto divide-y divide-zinc-100">
            {notificaciones.length === 0 ? (
              <div className="px-4 py-6 text-center text-zinc-400 text-xs italic">
                No tienes notificaciones por el momento.
              </div>
            ) : (
              notificaciones.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => handleMarcarLeida(notif)}
                  className={`px-4 py-3 hover:bg-zinc-50 transition-colors cursor-pointer flex gap-3 items-start ${
                    !notif.leido ? 'bg-zinc-50/40' : ''
                  }`}
                >
                  <span className="text-base shrink-0 mt-0.5" role="img" aria-label="Icono">
                    {getIcon(notif.tipo)}
                  </span>
                  
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-xs truncate ${!notif.leido ? 'font-semibold text-zinc-900' : 'text-zinc-700'}`}>
                        {notif.titulo}
                      </p>
                      <span className="text-[9px] text-zinc-400 shrink-0 font-medium">
                        {formatearFecha(notif.created_at)}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-550 leading-normal line-clamp-2">
                      {notif.mensaje}
                    </p>
                  </div>

                  {!notif.leido && (
                    <span className="h-1.5 w-1.5 bg-blue-500 rounded-full shrink-0 mt-1.5"></span>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
