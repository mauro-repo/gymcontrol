// src/routes/chat.routes.js
import { Router } from 'express';
import { ChatController } from '../controllers/ChatController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();
const ctrl = new ChatController();

// Todas las rutas de chat requieren autenticación
router.use(authMiddleware);

router.post('/', ctrl.chat.bind(ctrl));
router.get('/historial', ctrl.historial.bind(ctrl));
router.delete('/historial', ctrl.limpiarHistorial.bind(ctrl));

export default router;