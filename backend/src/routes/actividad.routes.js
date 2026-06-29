// src/routes/actividad.routes.js
import { Router } from 'express';
import { ActividadController } from '../controllers/ActividadController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { uploadAndProcess } from '../middlewares/upload.middleware.js';

const router = Router();
const ctrl = new ActividadController();

router.get('/', ctrl.getAll.bind(ctrl));
router.get('/:id', ctrl.getById.bind(ctrl));

// ✅ Redimensiona a 900x600 → uploads/activity/
router.post('/', authMiddleware, requireRole('ADMINISTRADOR'),
  ...uploadAndProcess('imagen', 'actividad'), ctrl.create.bind(ctrl));
router.put('/:id', authMiddleware, requireRole('ADMINISTRADOR'),
  ...uploadAndProcess('imagen', 'actividad'), ctrl.update.bind(ctrl));

router.delete('/:id', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.delete.bind(ctrl));
router.post('/:id/profesores', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.vincularProfesor.bind(ctrl));
router.delete('/:id/profesores/:profId', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.desvincularProfesor.bind(ctrl));

export default router;