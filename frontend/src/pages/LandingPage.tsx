import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

// Variable de entorno dinámica para despliegue
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : window.location.origin);

export default function LandingPage() {
  // --- ESTADOS DINÁMICOS DEL PORTAL ---
  const [videoUrl, setVideoUrl] = useState("https://vriunap.pe/vriadds/etica/img/videoetica.mp4");
  const [avisos, setAvisos] = useState<any[]>([]);
  const [formatos, setFormatos] = useState<any[]>([]);
  const [cronogramaList, setCronogramaList] = useState<any[]>([]);
  const [categoriaFormatoActiva, setCategoriaFormatoActiva] = useState<'humanos' | 'animales'>('humanos');
  
  // Estado para la ventana de "Ver todos los avisos"
  const [modalAvisosAbierto, setModalAvisosAbierto] = useState(false);
  
  // Estado para el menú de navegación en celulares/móviles
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  // --- CONEXIÓN CON EL BACKEND ---
  useEffect(() => {
    const cargarContenidoPortal = async () => {
      try {
        const response = await axios.get(`${API_URL}/api/portal/contenido`);
        if (response.data.videoUrl) setVideoUrl(response.data.videoUrl);
        if (response.data.avisos) setAvisos(response.data.avisos);
      } catch (error) {
        console.log("No se pudo cargar el portal dinámico.");
      }
    };

    const cargarFormatos = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/portal/formatos/metadatos`);
        setFormatos(res.data);
      } catch (error) {
        console.error("Error cargando formatos");
      }
    };

    const cargarCronograma = async () => {
      try {
        const res = await axios.get(`${API_URL}/api/portal/cronograma`);
        setCronogramaList(res.data);
      } catch (error) {
        console.error("Error cargando cronograma");
      }
    };

    cargarContenidoPortal();
    cargarFormatos();
    cargarCronograma();
  }, []);

  // Agrupamos el cronograma plano por mes para la tabla con rowSpan
  const cronogramaAgrupado = cronogramaList.reduce((acc: any[], item: any) => {
    const mesExistente = acc.find(x => x.mes.toUpperCase() === item.mes.toUpperCase());
    if (mesExistente) {
      mesExistente.fechas.push({ limite: item.limite, programada: item.programada });
    } else {
      acc.push({
        mes: item.mes.toUpperCase(),
        fechas: [{ limite: item.limite, programada: item.programada }]
      });
    }
    return acc;
  }, []);

  // Solo mostramos los 4 más recientes en la vista principal
  const avisosRecientes = avisos.slice(0, 4);

  return (
    <div className="min-h-screen bg-white font-sans flex flex-col scroll-smooth overflow-x-hidden">
      
      {/* NAVEGACIÓN */}
      <nav className="fixed w-full top-0 z-40 bg-white/90 backdrop-blur-md border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex justify-between h-16 sm:h-20 items-center">
          <div className="flex items-center gap-4 cursor-pointer" onClick={() => window.scrollTo(0,0)}>
            <img src="/logo.png" alt="Logo CIEI" className="h-10 sm:h-12 hover:scale-105 transition-transform" />
            <div className="hidden sm:flex flex-col border-l border-zinc-200 pl-3">
              <span className="font-semibold text-zinc-900 text-xl leading-tight">CIEI</span>
              <span className="text-xs font-medium text-zinc-500">UNA Puno</span>
            </div>
          </div>
          
          <div className="hidden md:flex gap-8 text-sm font-medium text-zinc-600">
            <a href="#procedimientos" className="hover:text-zinc-900 transition-colors">Procedimientos</a>
            <a href="#proyecto" className="hover:text-zinc-900 transition-colors">Proyecto</a>
            <a href="#formatos" className="hover:text-zinc-900 transition-colors">Formatos Oficiales</a>
            <a href="#avisos" className="hover:text-zinc-900 transition-colors">Avisos</a>
          </div>
          
          <div className="hidden md:block">
            <Link to="/login" className="bg-zinc-900 hover:bg-zinc-800 text-white px-5 py-2 rounded-lg font-medium text-sm transition-colors block">
              Portal del Sistema
            </Link>
          </div>

          {/* Botón menú móvil (Hamburguesa) */}
          <div className="flex md:hidden items-center gap-3">
            <Link to="/login" className="bg-zinc-900 hover:bg-zinc-800 text-white px-4 py-2 rounded-lg font-medium text-xs transition-colors">
              Portal
            </Link>
            <button 
              onClick={() => setMenuMovilAbierto(!menuMovilAbierto)} 
              className="text-zinc-600 hover:text-zinc-900 p-2 rounded-lg border border-zinc-200 transition-colors cursor-pointer"
            >
              {menuMovilAbierto ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12"/></svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16"/></svg>
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* MENÚ MÓVIL DESPLEGABLE */}
      {menuMovilAbierto && (
        <div className="md:hidden fixed top-16 sm:top-20 inset-x-0 bg-white border-b border-zinc-200 z-30 shadow-sm animate-fade-in p-5 flex flex-col gap-4">
          <a href="#procedimientos" onClick={() => setMenuMovilAbierto(false)} className="text-zinc-700 font-medium hover:text-zinc-900 transition-colors py-2 border-b border-zinc-100">Procedimientos</a>
          <a href="#proyecto" onClick={() => setMenuMovilAbierto(false)} className="text-zinc-700 font-medium hover:text-zinc-900 transition-colors py-2 border-b border-zinc-100">Proyecto</a>
          <a href="#formatos" onClick={() => setMenuMovilAbierto(false)} className="text-zinc-700 font-medium hover:text-zinc-900 transition-colors py-2 border-b border-zinc-100">Formatos Oficiales</a>
          <a href="#avisos" onClick={() => setMenuMovilAbierto(false)} className="text-zinc-700 font-medium hover:text-zinc-900 transition-colors py-2">Avisos</a>
        </div>
      )}

      <main className="flex-1">
        {/* SECCIÓN HERO */}
        <section className="relative pt-24 pb-16 sm:pt-32 sm:pb-24 lg:pt-44 lg:pb-32 min-h-[90vh] flex items-center overflow-hidden bg-white border-b border-zinc-100">
          {/* Gradient blobs */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-blue-100/60 to-purple-100/40 blur-3xl" />
            <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-emerald-100/50 to-cyan-100/40 blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full bg-amber-50/60 blur-3xl" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 w-full grid lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            
            <div className="lg:col-span-7">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-zinc-900 leading-tight tracking-tight mb-4">
                Comité de Ética en <br className="hidden sm:block" />
                Investigación Científica
              </h1>
              <p className="text-lg text-zinc-500 max-w-xl leading-relaxed mt-4 mb-8 sm:mb-10">
                Sistematizamos y agilizamos la evaluación de protocolos de investigación para proteger la vida, los derechos y la dignidad en estudios con humanos y animales.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <Link to="/login" className="bg-zinc-900 hover:bg-zinc-800 text-white font-medium px-6 py-3 rounded-lg transition-colors inline-flex items-center justify-center gap-2">
                  Iniciar Sesión
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                </Link>
                <Link to="/registro" className="border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-medium px-6 py-3 rounded-lg transition-colors inline-flex items-center justify-center">
                  Registrarse
                </Link>
              </div>
            </div>

            {/* VIDEO KODIAK INTELIGENTE */}
            <div className="lg:col-span-5 relative group w-full">
              <div className="relative border border-zinc-200 rounded-xl overflow-hidden shadow-sm bg-black aspect-video">
                
                {videoUrl.includes('youtube.com') || videoUrl.includes('youtu.be') ? (
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${
                      videoUrl.includes('v=') ? videoUrl.split('v=')[1].split('&')[0] : videoUrl.split('youtu.be/')[1]?.split('?')[0]
                    }?autoplay=1&mute=1&loop=1&playlist=${
                      videoUrl.includes('v=') ? videoUrl.split('v=')[1].split('&')[0] : videoUrl.split('youtu.be/')[1]?.split('?')[0]
                    }`}
                    title="Video Institucional"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                ) : (
                  <video controls autoPlay loop muted className="w-full h-full object-contain bg-black" src={videoUrl} />
                )}

              </div>
              <div className="absolute -bottom-4 right-4 z-20">
                <span className="bg-white border border-zinc-200 text-zinc-600 text-xs font-medium px-3 py-1 rounded-full shadow-sm flex items-center gap-1.5">
                  <svg className="w-3 h-3 text-zinc-500" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                  Video Institucional
                </span>
              </div>
            </div>

          </div>
        </section>

        {/* SECCIÓN PROCEDIMIENTOS Y CRONOGRAMA */}
        <section id="procedimientos" className="py-12 sm:py-16 lg:py-24 bg-white border-b border-zinc-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <span className="text-zinc-400 text-xs font-medium uppercase tracking-wider mb-2 block">Planificación Académica</span>
              <h2 className="text-3xl sm:text-4xl font-semibold text-zinc-900 mb-4">Procedimientos y Cronograma de Evaluación 2025</h2>
              <p className="text-zinc-500 max-w-2xl mx-auto text-sm sm:text-base">Consulte los plazos máximos para el envío de proyectos y las reuniones de evaluación programadas por el Comité.</p>
            </div>

            <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Proceso Informativo */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-zinc-50 border border-zinc-100 rounded-xl p-6">
                  <h3 className="text-xl font-semibold text-zinc-900 mb-6 flex items-center gap-3">
                    <span className="w-2 h-6 bg-zinc-900 rounded-full block"></span> Presentación
                  </h3>
                  
                  <div className="space-y-6">
                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-zinc-900 text-white flex items-center justify-center shrink-0 font-medium text-sm">1</div>
                      <div>
                        <h4 className="font-medium text-zinc-800 text-sm mb-1">Descargar Formatos</h4>
                        <p className="text-sm text-zinc-500 leading-relaxed">Elija los formatos oficiales de la sección de descargas según sea investigación en humanos o animales.</p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-zinc-100 text-zinc-700 flex items-center justify-center shrink-0 font-medium text-sm">2</div>
                      <div>
                        <h4 className="font-medium text-zinc-800 text-sm mb-1">Completar Datos</h4>
                        <p className="text-sm text-zinc-500 leading-relaxed">Redacte el protocolo y complete los formatos requeridos con la información detallada del equipo y la metodología.</p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-zinc-100 text-zinc-700 flex items-center justify-center shrink-0 font-medium text-sm">3</div>
                      <div>
                        <h4 className="font-medium text-zinc-800 text-sm mb-1">Registrar y Subir</h4>
                        <p className="text-sm text-zinc-500 leading-relaxed">Inicie sesión en el portal, suba los documentos en formato PDF y envíe el expediente digitalizado para revisión.</p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-xl bg-green-50 text-green-700 flex items-center justify-center shrink-0 font-medium text-sm border border-green-100">4</div>
                      <div>
                        <h4 className="font-medium text-zinc-800 text-sm mb-1">Sesión del Comité</h4>
                        <p className="text-sm text-zinc-500 leading-relaxed">El Comité se reúne ordinariamente en las fechas programadas y emite el dictamen final del expediente.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabla de Fechas */}
              <div className="lg:col-span-8">
                <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
                  <div className="overflow-x-auto table-responsive">
                    <table className="w-full text-left border-collapse min-w-[500px]">
                      <thead>
                        <tr className="bg-zinc-50 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider border-b border-zinc-200">
                          <th className="px-3 sm:px-6 py-3 sm:py-4 text-center w-1/4 border-r border-zinc-200 text-[10px] sm:text-[11px]">Mes</th>
                          <th className="px-3 sm:px-6 py-3 sm:py-4 text-center w-3/8 border-r border-zinc-200 text-[10px] sm:text-[11px]">Fecha Límite para Envío</th>
                          <th className="px-3 sm:px-6 py-3 sm:py-4 text-center w-3/8 text-[10px] sm:text-[11px]">Fecha Programada</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cronogramaAgrupado.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="px-6 py-8 text-center text-zinc-500 font-medium text-xs sm:text-sm">
                              No hay fechas programadas en el cronograma actual.
                            </td>
                          </tr>
                        ) : (
                          cronogramaAgrupado.flatMap((mesData, mesIdx) => 
                            mesData.fechas.map((fecha: any, fechaIdx: number) => {
                              // Alternar fondo para legibilidad
                              const isEvenMes = mesIdx % 2 === 0;
                              return (
                                <tr 
                                  key={`${mesIdx}-${fechaIdx}`} 
                                  className={`border-b border-zinc-100 hover:bg-zinc-50 transition-colors ${
                                    isEvenMes ? 'bg-zinc-50/30' : 'bg-white'
                                  }`}
                                >
                                  {fechaIdx === 0 && (
                                    <td 
                                      rowSpan={mesData.fechas.length} 
                                      className="px-3 sm:px-6 py-3 sm:py-5 font-semibold text-zinc-700 border-r border-zinc-200 align-middle text-center uppercase tracking-wide bg-zinc-50/60 text-xs sm:text-sm"
                                    >
                                      {mesData.mes}
                                    </td>
                                  )}
                                  <td className="px-3 sm:px-6 py-3 sm:py-5 text-zinc-600 font-medium border-r border-zinc-100 text-center">
                                    <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1 rounded-full bg-red-50 text-red-600 text-[10px] sm:text-xs font-medium border border-red-100">
                                      <svg className="w-3.5 h-3.5 text-red-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                                      {fecha.limite}
                                    </span>
                                  </td>
                                  <td className="px-3 sm:px-6 py-3 sm:py-5 text-zinc-600 font-medium text-center">
                                    <span className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-600 text-[10px] sm:text-xs font-medium border border-blue-100">
                                      <svg className="w-3.5 h-3.5 text-blue-600 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>
                                      {fecha.programada}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })
                          )
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECCIÓN PROYECTO - PROCEDIMIENTOS DE PRESENTACIÓN */}
        <section id="proyecto" className="py-12 sm:py-16 lg:py-24 bg-zinc-50 border-b border-zinc-100 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="text-center mb-10 sm:mb-16">
              <span className="text-zinc-400 text-xs font-medium uppercase tracking-wider mb-2 block">Flujo de Trámite</span>
              <h2 className="text-3xl sm:text-4xl font-semibold text-zinc-900 mb-4">Procedimientos de Presentación</h2>
              <p className="text-zinc-500 max-w-3xl mx-auto text-sm sm:text-base leading-relaxed">
                Los proyectos deberán ser presentados como máximo <span className="font-semibold text-zinc-700">cuatro días antes</span> de la reunión ordinaria programada. Estos, junto con los formatos, deberán ser presentados a través del correo <a href="mailto:ciei@unap.edu.pe" className="text-zinc-700 hover:underline font-semibold">ciei@unap.pe</a>.
              </p>
            </div>

            {/* FLUJO DE TRÁMITE – Diagrama de flujo visual y limpio */}
            <div className="max-w-3xl mx-auto flex flex-col items-center">

              {/* Paso 1 */}
              <div className="w-full max-w-md bg-white border border-zinc-200 rounded-xl p-4 hover:border-zinc-300 transition-colors text-center relative shadow-sm">
                <span className="bg-zinc-100 text-zinc-600 text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider mb-1.5 inline-block">Paso 1</span>
                <h4 className="font-semibold text-zinc-900 text-sm">Descargar y completar formatos</h4>
                <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">Elija los formatos oficiales de investigación (humanos o animales) de la sección inferior.</p>
              </div>

              {/* Conector */}
              <div className="w-0.5 h-8 bg-zinc-200"></div>

              {/* Paso 2 */}
              <div className="w-full max-w-md bg-white border border-zinc-200 rounded-xl p-4 hover:border-zinc-300 transition-colors text-center relative shadow-sm">
                <span className="bg-zinc-100 text-zinc-600 text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider mb-1.5 inline-block">Paso 2</span>
                <h4 className="font-semibold text-zinc-900 text-sm">Presentar solicitud al CIEI</h4>
                <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto mb-2">Adjunte los archivos correspondientes y envíelos al correo:</p>
                <a href="mailto:ciei@unap.edu.pe" className="inline-flex items-center gap-1.5 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-zinc-800 text-xs font-mono font-medium px-3 py-1 rounded-lg transition-colors">
                  ciei@unap.edu.pe
                </a>
              </div>

              {/* Conector */}
              <div className="w-0.5 h-8 bg-zinc-200"></div>

              {/* Decisión (Evaluación) */}
              <div className="w-full max-w-md bg-zinc-900 text-white rounded-xl p-5 text-center relative shadow-md border border-zinc-800">
                <span className="bg-white/10 text-zinc-300 text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider mb-1.5 inline-block">Evaluación del Comité</span>
                <h4 className="font-semibold text-sm">¿El proyecto se encuentra apto?</h4>
                <p className="text-xs text-zinc-400 mt-1 max-w-xs mx-auto">Se analizan los aspectos metodológicos, bioéticos y legales.</p>
              </div>

              {/* Bifurcación Visual */}
              <div className="w-full max-w-xl relative h-6 my-1">
                {/* Línea horizontal de división */}
                <div className="absolute top-0 left-1/4 right-1/4 h-0.5 bg-zinc-200"></div>
                {/* Conectores hacia las columnas */}
                <div className="absolute top-0 left-1/4 w-0.5 h-6 bg-zinc-200"></div>
                <div className="absolute top-0 right-1/4 w-0.5 h-6 bg-zinc-200"></div>
              </div>

              {/* Resultados */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-2xl">
                
                {/* Camino NO - Observado */}
                <div className="flex flex-col items-center">
                  <span className="bg-amber-50 text-amber-600 border border-amber-100 text-[10px] font-semibold px-2.5 py-0.5 rounded-full mb-3 uppercase tracking-wider">NO APTO (Observado)</span>
                  <div className="w-full bg-white border border-amber-200 rounded-xl p-4 shadow-sm text-center space-y-2">
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      El CIEI emite una carta de observaciones. El investigador absuelve y reenvía para nueva evaluación.
                    </p>
                    <div className="inline-flex items-center gap-1 text-[10px] text-amber-600 font-semibold uppercase tracking-wider bg-amber-50/50 border border-amber-100 px-2 py-0.5 rounded">
                      <svg className="w-3 h-3 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 8H17"/></svg>
                      <span>Reevaluación</span>
                    </div>
                  </div>
                </div>

                {/* Camino SI - Aprobado */}
                <div className="flex flex-col items-center">
                  <span className="bg-green-50 text-green-600 border border-green-100 text-[10px] font-semibold px-2.5 py-0.5 rounded-full mb-3 uppercase tracking-wider">SÍ APTO (Aprobado)</span>
                  <div className="w-full bg-white border border-green-200 rounded-xl p-4 shadow-sm text-center space-y-2">
                    <p className="text-xs text-zinc-600 leading-relaxed">
                      El Comité aprueba el protocolo de investigación y genera de manera oficial la constancia de aprobación.
                    </p>
                    <div className="inline-flex items-center gap-1 text-[10px] text-green-600 font-semibold uppercase tracking-wider bg-green-50/50 border border-green-100 px-2 py-0.5 rounded">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                      <span>Fin del Trámite</span>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>
        </section>

        {/* SECCIÓN AVISOS DINÁMICA */}
        <section id="avisos" className="py-12 sm:py-16 lg:py-24 bg-zinc-50 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
              <div>
                <span className="text-zinc-400 text-xs font-medium uppercase tracking-wider mb-2 flex items-center gap-2">
                  Últimas Noticias
                </span>
                <h2 className="text-3xl font-semibold text-zinc-900">Avisos del Comité</h2>
              </div>
              {avisos.length > 4 && (
                <button 
                  onClick={() => setModalAvisosAbierto(true)}
                  className="border border-zinc-200 text-zinc-600 hover:bg-white hover:border-zinc-300 font-medium text-sm px-4 py-2 rounded-lg transition-colors flex items-center gap-1.5"
                >
                  Ver todos los avisos ({avisos.length}) <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
                </button>
              )}
            </div>

            {avisos.length === 0 ? (
              <div className="text-center py-20 bg-white rounded-xl border border-zinc-200 border-dashed">
                <p className="text-zinc-500 font-medium">No hay avisos publicados en este momento.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 gap-6 sm:gap-8">
                {avisosRecientes.map((aviso) => (
                  <div key={aviso.id} className="bg-white border border-zinc-200 rounded-xl p-5 hover:border-zinc-300 hover:shadow-sm transition-all flex flex-col">
                    
                    {aviso.imagen_url && (
                      <div className="w-full h-48 mb-5 rounded-lg overflow-hidden bg-zinc-100 border border-zinc-100 relative">
                        <img src={aviso.imagen_url} alt="Imagen adjunta" className="w-full h-full object-cover" />
                      </div>
                    )}

                    <div className="flex items-center gap-3 mb-4">
                      <span className="bg-zinc-100 text-zinc-600 text-xs font-medium px-2.5 py-0.5 rounded-full">
                        {aviso.tipo}
                      </span>
                      <span className="text-zinc-400 text-sm font-medium">Publicado: {aviso.fecha}</span>
                    </div>
                    
                    <h3 className="text-lg font-semibold text-zinc-900 hover:text-zinc-700 transition-colors mb-3">
                      {aviso.titulo}
                    </h3>
                    <p className="text-zinc-600 text-sm mb-4 whitespace-pre-wrap flex-1">{aviso.texto}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* SECCIÓN FORMATOS OFICIALES DINÁMICOS */}
        <section id="formatos" className="bg-white border-t border-zinc-100 py-12 sm:py-16 lg:py-24 relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
            <div className="text-center mb-10">
              <span className="text-zinc-400 text-xs font-medium uppercase tracking-wider mb-2 block">Descargas Necesarias</span>
              <h2 className="text-3xl sm:text-4xl font-semibold text-zinc-900 mb-4">Formatos Oficiales</h2>
              <p className="text-zinc-500 max-w-2xl mx-auto text-sm sm:text-base">Descargue las plantillas, complételas y adjúntelas dentro de la plataforma al enviar su expediente.</p>
            </div>

            {/* Selector de Categorías (Humanos vs Animales) */}
            <div className="flex flex-wrap justify-center gap-3 sm:gap-4 mb-8 sm:mb-12">
              <button 
                onClick={() => setCategoriaFormatoActiva('humanos')} 
                className={`font-medium text-sm px-5 py-2 rounded-full transition-all cursor-pointer flex items-center gap-2 ${
                  categoriaFormatoActiva === 'humanos' 
                    ? 'bg-zinc-900 text-white' 
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                🔬 <span className="hidden sm:inline">Investigación en </span>Humanos
              </button>
              <button 
                onClick={() => setCategoriaFormatoActiva('animales')} 
                className={`font-medium text-sm px-5 py-2 rounded-full transition-all cursor-pointer flex items-center gap-2 ${
                  categoriaFormatoActiva === 'animales' 
                    ? 'bg-zinc-900 text-white' 
                    : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                }`}
              >
                🐾 <span className="hidden sm:inline">Investigación en </span>Animales
              </button>
            </div>
            
            {formatos.filter(f => (f.categoria || 'humanos') === categoriaFormatoActiva).length === 0 ? (
              <div className="bg-zinc-50 border border-zinc-200 border-dashed rounded-xl py-10 text-center text-zinc-400">
                <p className="font-medium">No hay formatos subidos para esta categoría en este momento.</p>
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-8">
                {formatos
                  .filter(f => (f.categoria || 'humanos') === categoriaFormatoActiva)
                  .map((formato) => {
                    const esPDF = formato.titulo.toLowerCase().includes('pdf');
                    return (
                      <div key={formato.id} className="bg-white border border-zinc-200 rounded-xl p-5 hover:border-zinc-300 hover:shadow-sm transition-all flex flex-col">
                        <div className="w-12 h-12 bg-zinc-100 rounded-xl flex items-center justify-center text-zinc-500 mb-4">
                          {esPDF ? (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
                          ) : (
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                          )}
                        </div>
                        <h3 className="font-semibold text-zinc-900 text-base mb-3 flex-1">{formato.titulo}</h3>
                        
                        {formato.nombre_archivo_original ? (
                          <button onClick={() => window.open(`${API_URL}/api/portal/formatos/descargar/${formato.id}`)} className="bg-zinc-900 hover:bg-zinc-800 text-white font-medium py-2.5 rounded-lg w-full text-sm transition-colors flex items-center justify-center gap-2 mt-auto cursor-pointer">
                            Descargar Archivo <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                          </button>
                        ) : (
                          <button disabled className="bg-zinc-100 text-zinc-400 cursor-not-allowed py-2.5 rounded-lg w-full text-sm flex items-center justify-center gap-2 mt-auto">
                            Archivo no disponible
                          </button>
                        )}
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </section>
      </main>

      {/* PIE DE PÁGINA (Con Tooltip KODIAK) */}
      <footer className="bg-zinc-900 text-zinc-400 pt-12 sm:pt-20 pb-8 border-t border-zinc-800 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-8 sm:gap-12 mb-10 sm:mb-16">
            <div className="sm:col-span-2 md:col-span-5">
              <img src="/logovri.png" alt="VRI UNA Puno" className="h-12 sm:h-16 mb-4 sm:mb-6 drop-shadow-xl" />
              <p className="text-zinc-400 font-medium leading-relaxed mb-6 max-w-sm text-sm sm:text-base">Plataforma de Investigación y Desarrollo, garantizando los más altos estándares éticos y metodológicos en la ciencia de nuestra región.</p>
            </div>
            <div className="md:col-span-3">
              <h4 className="text-white font-semibold text-base mb-6 tracking-wide">Enlaces</h4>
              <ul className="space-y-4 font-medium text-sm">
                <li><a href="#" className="hover:text-white transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 bg-zinc-600 rounded-full"></span> Mesa Virtual</a></li>
                <li><a href="#" className="hover:text-white transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 bg-zinc-600 rounded-full"></span> Repositorio</a></li>
                <li><a href="#" className="hover:text-white transition-colors flex items-center gap-2"><span className="w-1.5 h-1.5 bg-zinc-600 rounded-full"></span> Reglamentos</a></li>
              </ul>
            </div>
            <div className="md:col-span-4">
              <h4 className="text-white font-semibold text-base mb-6 tracking-wide">Contacto Oficial</h4>
              <ul className="space-y-5 font-medium text-sm">
                <li className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0 text-zinc-400"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg></div>
                  <span className="mt-1.5">Av. Floral Nº 1153, Ciudad Universitaria<br/>Puno - Perú</span>
                </li>
                <li className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center shrink-0 text-zinc-400"><svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg></div>
                  <span>ciei.vri@unap.edu.pe</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div className="pt-6 sm:pt-8 border-t border-zinc-800 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6 text-xs sm:text-sm font-medium">
            <p className="text-zinc-500 text-center md:text-left">© 2026 Universidad Nacional del Altiplano. Todos los derechos reservados.</p>
            
            {/* TOOLTIP KODIAK */}
            <div className="relative group cursor-help flex items-center gap-3 bg-zinc-800 px-5 py-2.5 rounded-full border border-zinc-700 transition-all hover:border-zinc-600">
              <span className="text-zinc-500">Desarrollado por</span>
              <span className="font-semibold tracking-widest text-white">@KODIAK</span>
              <img src="/kodiak.png" alt="Kodiak" className="h-8 w-8 object-contain group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
              
              {/* Burbuja flotante con el correo */}
              <div className="absolute bottom-[110%] right-0 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-50">
                <div className="bg-zinc-800 border border-zinc-700 text-white font-medium text-xs px-4 py-2 rounded-xl shadow-xl whitespace-nowrap flex items-center gap-2">
                  <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/></svg>
                  eduardobox2@gmail.com
                </div>
                <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-zinc-800 border-b border-r border-zinc-700 transform rotate-45"></div>
              </div>
            </div>

          </div>
        </div>
      </footer>

      {/* MODAL GIGANTE DE AVISOS HISTÓRICOS */}
      {modalAvisosAbierto && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-2 sm:p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl border border-zinc-200 shadow-xl w-full max-w-4xl h-[85vh] sm:h-[80vh] flex flex-col overflow-hidden animate-fade-in">
            <div className="bg-white px-4 sm:px-8 py-4 sm:py-5 border-b border-zinc-100 flex justify-between items-center z-10">
              <h3 className="font-semibold text-zinc-900 text-lg sm:text-xl flex items-center gap-3">
                Historial de Comunicados
              </h3>
              <button onClick={() => setModalAvisosAbierto(false)} className="w-10 h-10 border border-zinc-200 text-zinc-600 hover:bg-zinc-50 hover:border-zinc-300 rounded-lg flex items-center justify-center font-medium transition-colors">✕</button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-5">
              {avisos.map((aviso) => (
                <div key={aviso.id} className="bg-zinc-50 border border-zinc-100 rounded-xl p-5 flex flex-col md:flex-row gap-6">
                  {aviso.imagen_url && (
                    <div className="w-full md:w-48 h-32 rounded-xl overflow-hidden shrink-0">
                      <img src={aviso.imagen_url} alt="Aviso" className="w-full h-full object-cover" />
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <span className="bg-zinc-100 text-zinc-600 text-xs font-medium px-2.5 py-0.5 rounded-full">
                        {aviso.tipo}
                      </span>
                      <span className="text-zinc-400 text-xs font-medium">{aviso.fecha}</span>
                    </div>
                    <h4 className="text-base font-semibold text-zinc-900 mb-2">{aviso.titulo}</h4>
                    <p className="text-zinc-600 text-sm whitespace-pre-wrap">{aviso.texto}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}