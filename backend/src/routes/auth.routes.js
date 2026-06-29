// src/routes/auth.routes.js
import { Router } from 'express';
import { AuthController } from '../controllers/AuthController.js';
import { loginLimiter } from '../middlewares/rateLimit.middleware.js';

const router = Router();
const ctrl = new AuthController();

router.post('/register', ctrl.register.bind(ctrl));
router.post('/login', loginLimiter, ctrl.login.bind(ctrl));
router.post('/refresh', ctrl.refresh.bind(ctrl));
router.post('/logout', ctrl.logout.bind(ctrl));

export default router;