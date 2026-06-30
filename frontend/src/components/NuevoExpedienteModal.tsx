import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : window.location.origin);

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function NuevoExpedienteModal({ isOpen, onClose, onSuccess }: ModalProps) {
  const navigate = useNavigate();
  const [cargando, setCargando] = useState(false);
  
  // Todos los campos exigidos en el Requisito 6
  const [formData, setFormData] = useState({
    titulo_proyecto: '',
    tipo_investigacion: 'humanos',
    facultad: '',
    escuela_profesional: '',
    resumen: '',
    objetivos: '',
    metodologia: '',
    investigadores_asociados: '',
    duracion: '',
    usa_muestras_biologicas: false,
    tipo_muestras_biologicas: '',
    origen_fondos: 'autofinanciado',
    involucra_grupos_vulnerables: false,
    descripcion_vulnerabilidad: '',
    es_invasivo: false
  });

  if (!isOpen) return null;

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    
    try {
      const token = localStorage.getItem('token');
      const respuesta = await axios.post(`${API_URL}/api/solicitudes`, formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      onSuccess(); 
      onClose(); 
      navigate(`/expediente/${respuesta.data.solicitudId}`);
      
    } catch (error: any) {
      alert(error.response?.data?.error || 'Error al crear el expediente.');
    } finally {
      setCargando(false);
    }
  };

  const inputCls = "w-full px-3 py-2.5 border border-zinc-200 rounded-lg text-sm bg-white text-zinc-900 outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8 transition-all font-normal placeholder:text-zinc-400";
  const labelCls = "block text-xs font-medium text-zinc-500 mb-1.5 uppercase tracking-wide";
  const sectionCls = "bg-white border border-zinc-100 rounded-xl p-5 space-y-4";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl border border-zinc-200 w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh] shadow-xl">
        
        {/* Cabecera */}
        <div className="px-6 py-4 border-b border-zinc-100 flex justify-between items-center shrink-0 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-zinc-900 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-900">Nuevo Expediente</h3>
              <p className="text-xs text-zinc-400">Complete los datos del protocolo de investigación</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>
        
        {/* Cuerpo con Scroll */}
        <div className="p-6 overflow-y-auto bg-zinc-50 space-y-4">
          <form id="expedienteForm" onSubmit={manejarEnvio} className="space-y-4">
            
            {/* Aviso informativo */}
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3.5 flex gap-2.5 text-sm text-blue-700">
              <svg className="w-4 h-4 shrink-0 mt-0.5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              <p className="font-medium">Complete la información del protocolo. Los archivos adjuntos se subirán en el siguiente paso.</p>
            </div>

            {/* SECCIÓN 1: Datos Generales */}
            <div className={sectionCls}>
              <h4 className="text-sm font-semibold text-zinc-700 border-b border-zinc-100 pb-2.5">1. Datos Generales</h4>
              
              <div>
                <label className={labelCls}>Título del Proyecto</label>
                <textarea
                  required
                  rows={2}
                  value={formData.titulo_proyecto}
                  onChange={(e) => setFormData({...formData, titulo_proyecto: e.target.value})}
                  className={`${inputCls} resize-none`}
                  placeholder="Ej: Impacto de la inteligencia artificial..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Facultad</label>
                  <input required type="text" value={formData.facultad} onChange={(e) => setFormData({...formData, facultad: e.target.value})} className={inputCls} placeholder="Ej: Ingeniería Estadística" />
                </div>
                <div>
                  <label className={labelCls}>Escuela Profesional</label>
                  <input required type="text" value={formData.escuela_profesional} onChange={(e) => setFormData({...formData, escuela_profesional: e.target.value})} className={inputCls} placeholder="Ej: Estadística e Informática" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Tipo de Investigación</label>
                  <select value={formData.tipo_investigacion} onChange={(e) => setFormData({...formData, tipo_investigacion: e.target.value})} className={inputCls}>
                    <option value="humanos">Investigación en Humanos</option>
                    <option value="animales">Investigación en Animales</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Duración Proyectada</label>
                  <input type="text" value={formData.duracion} onChange={(e) => setFormData({...formData, duracion: e.target.value})} className={inputCls} placeholder="Ej: 6 meses" />
                </div>
              </div>
              
              <div>
                <label className={labelCls}>Investigadores Asociados (Opcional)</label>
                <input type="text" value={formData.investigadores_asociados} onChange={(e) => setFormData({...formData, investigadores_asociados: e.target.value})} className={inputCls} placeholder="Nombres separados por comas" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-zinc-100 pt-4">
                <div>
                  <label className={labelCls}>Origen de los Fondos</label>
                  <select value={formData.origen_fondos} onChange={(e) => setFormData({...formData, origen_fondos: e.target.value})} className={inputCls}>
                    <option value="autofinanciado">Autofinanciado</option>
                    <option value="fedu">FEDU - UNA Puno</option>
                    <option value="externo">Financiamiento Externo</option>
                    <option value="otros">Otros Convenios</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>¿Utiliza Muestras Biológicas?</label>
                  <select value={formData.usa_muestras_biologicas ? "true" : "false"} onChange={(e) => setFormData({...formData, usa_muestras_biologicas: e.target.value === "true"})} className={inputCls}>
                    <option value="false">No utiliza muestras biológicas</option>
                    <option value="true">Sí utiliza muestras biológicas</option>
                  </select>
                </div>
              </div>

              {formData.usa_muestras_biologicas && (
                <div className="animate-fade-in">
                  <label className={labelCls}>Describa las Muestras Biológicas y su procedencia</label>
                  <input required type="text" value={formData.tipo_muestras_biologicas} onChange={(e) => setFormData({...formData, tipo_muestras_biologicas: e.target.value})} className={inputCls} placeholder="Ej: Muestras de sangre venosa, hisopado bucal, biopsia de tejido..." />
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-zinc-100 pt-4">
                <div>
                  <label className={labelCls}>¿Involucra Grupos Vulnerables?</label>
                  <select value={formData.involucra_grupos_vulnerables ? "true" : "false"} onChange={(e) => setFormData({...formData, involucra_grupos_vulnerables: e.target.value === "true"})} className={inputCls}>
                    <option value="false">No involucra grupos vulnerables</option>
                    <option value="true">Sí involucra grupos vulnerables</option>
                  </select>
                </div>
                <div>
                  <label className={labelCls}>¿Es un estudio invasivo?</label>
                  <select value={formData.es_invasivo ? "true" : "false"} onChange={(e) => setFormData({...formData, es_invasivo: e.target.value === "true"})} className={inputCls}>
                    <option value="false">No es invasivo</option>
                    <option value="true">Sí es invasivo</option>
                  </select>
                </div>
              </div>

              {formData.involucra_grupos_vulnerables && (
                <div className="animate-fade-in">
                  <label className={labelCls}>Describa la población vulnerable a participar y justifique su inclusión</label>
                  <textarea required rows={2} value={formData.descripcion_vulnerabilidad} onChange={(e) => setFormData({...formData, descripcion_vulnerabilidad: e.target.value})} className={`${inputCls} resize-none`} placeholder="Describa si son niños, embarazadas, personas con problemas de salud mental, etc." />
                </div>
              )}
            </div>

            {/* SECCIÓN 2: Resumen Científico */}
            <div className={sectionCls}>
              <h4 className="text-sm font-semibold text-zinc-700 border-b border-zinc-100 pb-2.5">2. Resumen Científico</h4>
              
              <div>
                <label className={labelCls}>Resumen del Proyecto</label>
                <textarea required rows={3} value={formData.resumen} onChange={(e) => setFormData({...formData, resumen: e.target.value})} className={`${inputCls} resize-none`} placeholder="Breve descripción del estudio..." />
              </div>
              <div>
                <label className={labelCls}>Objetivos (General y Específicos)</label>
                <textarea required rows={3} value={formData.objetivos} onChange={(e) => setFormData({...formData, objetivos: e.target.value})} className={`${inputCls} resize-none`} placeholder="1. Objetivo General&#10;2. Objetivos Específicos..." />
              </div>
              <div>
                <label className={labelCls}>Metodología a emplear</label>
                <textarea required rows={3} value={formData.metodologia} onChange={(e) => setFormData({...formData, metodologia: e.target.value})} className={`${inputCls} resize-none`} placeholder="Diseño de estudio, muestra, instrumentos..." />
              </div>
            </div>

          </form>
        </div>

        {/* Pie Fijo: Botones */}
        <div className="bg-white border-t border-zinc-100 px-6 py-4 shrink-0 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-600 border border-zinc-200 hover:bg-zinc-50 hover:border-zinc-300 transition-colors"
          >
            Cancelar
          </button>
          <button 
            type="submit" 
            form="expedienteForm"
            disabled={cargando}
            className={`px-5 py-2 rounded-lg text-sm font-medium text-white transition-all flex items-center gap-2 ${
              cargando ? 'bg-zinc-400 cursor-not-allowed' : 'bg-zinc-900 hover:bg-zinc-800'
            }`}
          >
            {cargando ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
                Creando Borrador...
              </>
            ) : (
              <>
                Guardar y Subir Archivos
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/>
                </svg>
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}