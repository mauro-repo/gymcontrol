// src/routes/pedido.routes.js
import { Router } from 'express';
import { PedidoController } from '../controllers/PedidoController.js';
import { optionalAuth } from '../middlewares/auth.middleware.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';

const router = Router();
const ctrl = new PedidoController();

router.post('/', optionalAuth, ctrl.crear.bind(ctrl));
router.get('/mis-pedidos', authMiddleware, ctrl.getMios.bind(ctrl));

export default router;