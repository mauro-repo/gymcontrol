// src/routes/pago.routes.js
import { Router } from 'express';
import { PagoController } from '../controllers/PagoController.js';
import { authMiddleware, optionalAuth } from '../middlewares/auth.middleware.js';

const router = Router();
const ctrl = new PagoController();

// Rutas públicas (o con auth opcional para el carrito)
router.post('/preferencia', optionalAuth, ctrl.crearPreferencia.bind(ctrl));
router.get('/config', ctrl.getPublicKey.bind(ctrl));

// Rutas protegidas (pago de actividades)
router.post('/preferencia-actividad', authMiddleware, ctrl.crearPreferenciaActividad.bind(ctrl));

// Webhook de Mercado Pago (recibe notificaciones de MP)
router.post('/webhook', ctrl.webhook.bind(ctrl));

export default router;