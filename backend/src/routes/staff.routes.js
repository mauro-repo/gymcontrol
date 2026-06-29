// src/routes/staff.routes.js
import { Router } from 'express';
import { StaffController } from '../controllers/StaffController.js';
import { optionalAuth } from '../middlewares/auth.middleware.js';

const router = Router();
const ctrl = new StaffController();

router.get('/', optionalAuth, ctrl.getAll.bind(ctrl));
router.get('/:id', optionalAuth, ctrl.getById.bind(ctrl));

export default router;