import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

interface UsuarioData {
  id: number;
  dni: string;
  nombres: string;
  apellidos: string;
  correo_institucional: string;
  rol: string;
  estado: string;
}

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : window.location.origin);

export default function GestionUsuarios() {
  const [usuarios, setUsuarios] = useState<UsuarioData[]>([]);
  const [cargando, setCargando] = useState(false);
  const navigate = useNavigate();

  // Estados del formulario
  const [mostrarForm, setMostrarForm] = useState(false);
  const [formData, setFormData] = useState({
    dni: '', nombres: '', apellidos: '', correo_institucional: '', password: '', rol: 'investigador'
  });

  const cargarUsuarios = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_URL}/api/usuarios`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsuarios(res.data.usuarios);
    } catch (error: any) {
      console.error('Error cargando usuarios', error);
      alert("Error del Servidor: " + (error.response?.data?.error || error.message));
    }
  };

  useEffect(() => {
    cargarUsuarios();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const crearUsuario = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_URL}/api/usuarios`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      alert('Usuario creado con éxito');
      setMostrarForm(false);
      setFormData({ dni: '', nombres: '', apellidos: '', correo_institucional: '', password: '', rol: 'investigador' });
      cargarUsuarios(); // Recargar la tabla
    } catch (error: any) {
      alert(error.response?.data?.error || 'Error al crear usuario');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 font-sans flex flex-col overflow-x-hidden relative">
      {/* Navbar */}
      <nav className="bg-white/90 backdrop-blur-md border-b border-zinc-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3">
          <button
            onClick={() => navigate('/comite')}
            className="border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:border-zinc-300 text-sm font-medium px-4 py-2 rounded-lg transition-colors shrink-0 self-start sm:self-auto"
          >
            ← Volver al Panel
          </button>
          <span className="font-semibold text-base text-zinc-900">Directorio de Usuarios y Roles</span>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 py-8 w-full flex-1 flex flex-col md:flex-row gap-6">

        {/* TABLA DE USUARIOS */}
        <div className="flex-1 bg-white rounded-xl border border-zinc-200 overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
            <h2 className="text-lg sm:text-xl font-semibold text-zinc-900">Personal Registrado</h2>
            <button
              onClick={() => setMostrarForm(!mostrarForm)}
              className="bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-sm px-4 py-2 rounded-lg transition-colors self-start sm:self-auto"
            >
              {mostrarForm ? 'Cerrar Formulario' : '+ Nuevo Usuario'}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-zinc-100">
              <thead className="bg-zinc-50">
                <tr>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">DNI</th>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Nombre Completo</th>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Correo</th>
                  <th className="px-6 py-3 text-left text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">Rol</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {usuarios.map(u => (
                  <tr key={u.id} className="hover:bg-zinc-50 transition-colors">
                    <td className="px-6 py-4 text-sm font-medium text-zinc-700">{u.dni}</td>
                    <td className="px-6 py-4 text-sm font-medium text-zinc-900">{u.nombres} {u.apellidos}</td>
                    <td className="px-6 py-4 text-sm text-zinc-500">{u.correo_institucional}</td>
                    <td className="px-6 py-4">
                      <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                        {u.rol}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FORMULARIO LATERAL (Se muestra si mostrarForm es true) */}
        {mostrarForm && (
          <div className="w-full md:w-96 bg-white rounded-xl border border-zinc-200 p-6 h-fit">
            <h3 className="text-base font-semibold text-zinc-900 mb-4">Crear Credenciales</h3>
            <form onSubmit={crearUsuario} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block">DNI</label>
                <input
                  required
                  name="dni"
                  value={formData.dni}
                  onChange={handleChange}
                  className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all w-full"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Nombres</label>
                  <input
                    required
                    name="nombres"
                    value={formData.nombres}
                    onChange={handleChange}
                    className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all w-full"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Apellidos</label>
                  <input
                    required
                    name="apellidos"
                    value={formData.apellidos}
                    onChange={handleChange}
                    className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all w-full"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Correo Institucional</label>
                <input
                  required
                  type="email"
                  name="correo_institucional"
                  value={formData.correo_institucional}
                  onChange={handleChange}
                  className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Contraseña Temporal</label>
                <input
                  required
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all w-full"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-zinc-500 mb-1.5 block">Asignar Rol</label>
                <select
                  required
                  name="rol"
                  value={formData.rol}
                  onChange={handleChange}
                  className="border border-zinc-200 rounded-lg px-3 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-400 transition-all w-full text-zinc-700"
                >
                  <option value="investigador">Investigador</option>
                  <option value="revisor">Miembro CIEI (Revisor)</option>
                  <option value="secretario">Secretario CIEI</option>
                  <option value="presidente">Presidente CIEI</option>
                  <option value="admin">Administrador</option>
                </select>
              </div>
              <button
                disabled={cargando}
                type="submit"
                className="w-full bg-zinc-900 hover:bg-zinc-800 text-white font-medium text-sm py-2.5 rounded-lg mt-4 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {cargando ? 'Registrando...' : 'Registrar Cuenta'}
              </button>
            </form>
          </div>
        )}

      </main>
    </div>
  );
}