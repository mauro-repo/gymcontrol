// src/routes/asistencia.routes.js
import { Router } from 'express';
import { AsistenciaController } from '../controllers/AsistenciaController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';

const router = Router();
const ctrl = new AsistenciaController();

router.post('/entrada', authMiddleware, ctrl.solicitarEntrada.bind(ctrl));
router.post('/salida', authMiddleware, requireRole('STAFF'), ctrl.solicitarSalida.bind(ctrl));
router.get('/pendientes', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.getPendientes.bind(ctrl));
router.put('/:id/admitir', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.admitir.bind(ctrl));
router.put('/:id/denegar', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.denegar.bind(ctrl));
router.put('/:id/salida/registrar', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.registrarSalida.bind(ctrl));
router.put('/:id/salida/rechazar', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.rechazarSalida.bind(ctrl));
router.get('/mis-asistencias', authMiddleware, ctrl.getMias.bind(ctrl));
router.get('/usuario/:id', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.getByUsuario.bind(ctrl));
router.post('/admin/registro', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.registrarPorAdmin.bind(ctrl));
router.post('/admin/salida-manual', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.registrarSalidaManual.bind(ctrl));

export default router;