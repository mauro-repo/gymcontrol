// backend/src/routes/usuario.routes.js
import { Router } from 'express';
import { UsuarioController } from '../controllers/UsuarioController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { uploadImage } from '../middlewares/upload.middleware.js';

const router = Router();
const ctrl = new UsuarioController();

router.get('/notificaciones', authMiddleware, ctrl.getNotificaciones.bind(ctrl));
router.put('/notificaciones/:id/leida', authMiddleware, ctrl.marcarLeida.bind(ctrl));
router.get('/perfil', authMiddleware, ctrl.getPerfil.bind(ctrl));

router.put('/:id', authMiddleware, uploadImage.single('foto'), ctrl.update.bind(ctrl));
router.put('/:id/password', authMiddleware, ctrl.changePassword.bind(ctrl));
router.delete('/:id', authMiddleware, ctrl.delete.bind(ctrl));

router.get('/perfil/actividades', authMiddleware, ctrl.getActividades.bind(ctrl));
router.post('/perfil/inscribir', authMiddleware, ctrl.inscribirActividad.bind(ctrl));
router.post('/perfil/pagar-mensualidad', authMiddleware, ctrl.pagarMensualidad.bind(ctrl));

// ✅ RUTA FALTANTE: el frontend (detalle de actividad, pago efectivo) llama a este endpoint
// que no existía — causaba "Error en la petición"
router.post('/perfil/inscribir-y-pagar', authMiddleware, ctrl.inscribirYPagar.bind(ctrl));

router.get('/tour/status', authMiddleware, ctrl.getTourStatus.bind(ctrl));
router.post('/tour/status', authMiddleware, ctrl.setTourStatus.bind(ctrl));

export default router;