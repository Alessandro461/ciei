import { Router } from 'express';
import { 
    getContenido, 
    updateVideo, 
    crearAviso, 
    editarAviso, 
    eliminarAviso,
    listarFormatosMetadatos,
    crearFormato,
    editarTituloFormato,
    eliminarFormato,
    actualizarFormatoOficial, 
    descargarFormatoPublico,
    getCronograma,
    guardarCronograma
} from '../controllers/portal.controller';
import { verificarToken } from '../middlewares/authMiddleware'; 
import { uploadFormatos } from '../middlewares/upload.middleware'; 

const router = Router();

// ==========================================
// 1. RUTAS PÚBLICAS (Landing Page)
// ==========================================
router.get('/contenido', getContenido);
router.get('/formatos/descargar/:id', descargarFormatoPublico);
router.get('/formatos/metadatos', listarFormatosMetadatos);
router.get('/cronograma', getCronograma); // Nuevo GET público

// ==========================================
// 2. RUTAS PRIVADAS (Panel del Administrador)
// ==========================================
router.put('/video', verificarToken, updateVideo);
router.post('/avisos', verificarToken, crearAviso);
router.put('/avisos/:id', verificarToken, editarAviso);
router.delete('/avisos/:id', verificarToken, eliminarAviso);

// --- NUEVO CRUD DINÁMICO DE FORMATOS INSTITUCIONALES ---
router.post('/formatos', verificarToken, crearFormato);
router.put('/formatos/:id/titulo', verificarToken, editarTituloFormato);
router.delete('/formatos/:id', verificarToken, eliminarFormato);
router.put('/formatos/subir/:id', verificarToken, uploadFormatos.single('formato'), actualizarFormatoOficial);

// --- NUEVO CRUD DE CRONOGRAMA ---
router.post('/cronograma', verificarToken, guardarCronograma); // Nuevo POST admin para guardar/crear de cero

export default router;
