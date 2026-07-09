import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:3000' : window.location.origin);

export default function Registro() {
  const navigate = useNavigate();

  const [tipoDoc, setTipoDoc] = useState('DNI');
  const [documento, setDocumento] = useState('');
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');

  const [buscandoDni, setBuscandoDni] = useState(false);
  const [errorRegistro, setErrorRegistro] = useState('');
  const [camposBloqueados, setCamposBloqueados] = useState(true);
  const [mensajeApi, setMensajeApi] = useState('');

  useEffect(() => {
    if (tipoDoc !== 'DNI') {
      setCamposBloqueados(false);
      setMensajeApi('');
    } else {
      setCamposBloqueados(true);
      if (documento.length !== 8) {
        setNombres('');
        setApellidos('');
      }
    }
  }, [tipoDoc, documento]);

  const buscarDNI = async (numeroDni: string) => {
    setBuscandoDni(true);
    setMensajeApi('Buscando en base de datos...');
    try {
      const response = await axios.get(`${API_URL}/api/auth/dni/${numeroDni}`);
      const data = response.data;
      if (data.nombres) {
        setNombres(data.nombres);
        setApellidos(`${data.apellidoPaterno} ${data.apellidoMaterno}`);
        setCamposBloqueados(true);
        setMensajeApi('¡DNI verificado con éxito!');
      } else {
        throw new Error('DNI no encontrado');
      }
    } catch (error) {
      setCamposBloqueados(false);
      setMensajeApi('DNI no encontrado. Ingrese sus datos manualmente.');
    } finally {
      setBuscandoDni(false);
    }
  };

  const handleDocumentoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valor = tipoDoc === 'DNI' ? e.target.value.replace(/\D/g, '') : e.target.value;
    const maxLen = tipoDoc === 'DNI' ? 8 : (tipoDoc === 'CE' ? 9 : 12);
    if (valor.length <= maxLen) {
      setDocumento(valor);
      if (tipoDoc === 'DNI') {
        if (valor.length === 8) {
          buscarDNI(valor);
        } else {
          setNombres('');
          setApellidos('');
          setCamposBloqueados(true);
          setMensajeApi('');
        }
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorRegistro('');
    if (password !== confirmarPassword) {
      setErrorRegistro('Las contraseñas no coinciden.');
      return;
    }
    try {
      await axios.post(`${API_URL}/api/auth/registro`, {
        dni: documento,
        nombres,
        apellidos,
        correo_institucional: correo,
        password,
        facultad: 'No especificada',
        rol: 'investigador'
      });
      navigate('/login');
    } catch (error: any) {
      setErrorRegistro(error.response?.data?.error || 'Error al registrar el usuario');
    }
  };

  const isFormValid =
    documento.length > 0 &&
    nombres.trim() !== '' &&
    apellidos.trim() !== '' &&
    correo &&
    password &&
    confirmarPassword &&
    password === confirmarPassword;

  // Determine DNI message style
  const dniMensajeClass = buscandoDni
    ? 'text-xs text-zinc-400 mt-1 animate-pulse'
    : mensajeApi.startsWith('¡DNI verificado')
    ? 'text-xs text-green-600 mt-1 font-medium'
    : mensajeApi
    ? 'text-xs text-amber-600 mt-1 font-medium'
    : '';

  const passwordMismatch =
    confirmarPassword.length > 0 && password !== confirmarPassword;

  const baseInputClass =
    'w-full px-3 py-2.5 border border-zinc-200 rounded-lg text-sm bg-white text-zinc-900 outline-none focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8 transition-all placeholder:text-zinc-400';

  const blockedInputClass =
    'w-full px-3 py-2.5 border border-zinc-200 rounded-lg text-sm bg-zinc-50 text-zinc-400 cursor-not-allowed outline-none';

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col justify-center py-10 px-4 font-sans">
      {/* Logo + Header */}
      <div className="flex flex-col items-center">
        <img
          src="/logo.png"
          alt="CIEI Logo"
          className="h-12 w-auto object-contain"
          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
        />
        <h1 className="text-2xl font-semibold text-zinc-900 text-center mt-5">
          Crear cuenta
        </h1>
        <p className="text-sm text-zinc-500 text-center mt-1">
          Regístrate para acceder al sistema CIEI
        </p>
        <p className="text-sm text-zinc-500 text-center mt-1">
          ¿Ya tienes cuenta?{' '}
          <Link
            to="/login"
            className="text-zinc-900 font-medium underline underline-offset-2 hover:text-zinc-600 transition-colors"
          >
            Inicia sesión
          </Link>
        </p>
      </div>

      {/* Form Card */}
      <div className="bg-white border border-zinc-200 rounded-2xl p-6 sm:p-8 max-w-xl mx-auto w-full mt-6">

        {/* Error Alert */}
        {errorRegistro && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm font-medium p-3 rounded-lg mb-5 flex gap-2">
            <span>⚠</span>
            <span>{errorRegistro}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Tipo de Documento */}
          <div>
            <span className="text-xs font-medium text-zinc-500 mb-2 block uppercase tracking-wide">
              Tipo de documento
            </span>
            <div className="flex gap-2">
              {['DNI', 'CE', 'Pasaporte'].map((tipo) => (
                <label key={tipo} className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="tipoDoc"
                    value={tipo}
                    checked={tipoDoc === tipo}
                    onChange={() => {
                      setTipoDoc(tipo);
                      setDocumento('');
                      setNombres('');
                      setApellidos('');
                      setMensajeApi('');
                    }}
                    className="accent-zinc-900"
                  />
                  <span className="text-sm text-zinc-700">{tipo}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Número de Documento */}
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">
              Número de documento
            </label>
            <input
              type="text"
              value={documento}
              onChange={handleDocumentoChange}
              placeholder={
                tipoDoc === 'DNI' ? '8 dígitos' : tipoDoc === 'CE' ? '9 caracteres' : '12 caracteres'
              }
              className={baseInputClass}
              inputMode={tipoDoc === 'DNI' ? 'numeric' : 'text'}
            />
            {mensajeApi && (
              <p className={dniMensajeClass}>{mensajeApi}</p>
            )}
          </div>

          {/* Nombres */}
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">
              Nombres
            </label>
            <input
              type="text"
              value={nombres}
              onChange={(e) => setNombres(e.target.value)}
              readOnly={camposBloqueados}
              placeholder="Nombres completos"
              className={camposBloqueados ? blockedInputClass : baseInputClass}
            />
          </div>

          {/* Apellidos */}
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">
              Apellidos
            </label>
            <input
              type="text"
              value={apellidos}
              onChange={(e) => setApellidos(e.target.value)}
              readOnly={camposBloqueados}
              placeholder="Apellidos completos"
              className={camposBloqueados ? blockedInputClass : baseInputClass}
            />
          </div>

          {/* Correo */}
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">
              Correo institucional
            </label>
            <input
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              placeholder="correo@institución.edu.pe"
              className={baseInputClass}
            />
          </div>

          {/* Contraseña */}
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mínimo 8 caracteres"
              className={baseInputClass}
            />
          </div>

          {/* Confirmar contraseña */}
          <div>
            <label className="text-xs font-medium text-zinc-500 mb-1.5 block">
              Confirmar contraseña
            </label>
            <input
              type="password"
              value={confirmarPassword}
              onChange={(e) => setConfirmarPassword(e.target.value)}
              placeholder="Repite tu contraseña"
              className={
                passwordMismatch
                  ? 'w-full px-3 py-2.5 border border-red-300 rounded-lg text-sm bg-red-50 text-zinc-900 outline-none focus:border-red-400 focus:ring-2 focus:ring-red-500/10 transition-all placeholder:text-zinc-400'
                  : baseInputClass
              }
            />
            {passwordMismatch && (
              <p className="text-xs text-red-600 mt-1 font-medium">
                Las contraseñas no coinciden.
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!isFormValid}
            className={
              isFormValid
                ? 'bg-zinc-900 hover:bg-zinc-800 text-white font-medium py-2.5 w-full rounded-lg text-sm transition-colors'
                : 'bg-zinc-200 text-zinc-400 cursor-not-allowed py-2.5 w-full rounded-lg text-sm'
            }
          >
            Crear cuenta
          </button>

        </form>
      </div>
    </div>
  );
}