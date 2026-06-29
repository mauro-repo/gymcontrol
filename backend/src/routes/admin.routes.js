// backend/src/routes/admin.routes.js
import { Router } from 'express';
import { AdminController } from '../controllers/AdminController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { uploadMultipleAndProcess } from '../middlewares/upload.middleware.js';
import db from '../config/database.js';

const router = Router();
const ctrl = new AdminController();

router.use(authMiddleware, requireRole('ADMINISTRADOR'));

router.get('/roles', async (req, res) => {
  try {
    const roles = await db.query('SELECT * FROM rol ORDER BY id_rol');
    return res.json({ success: true, data: roles });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
});

router.get('/usuarios', ctrl.getUsuarios.bind(ctrl));
router.get('/usuarios/pendientes', ctrl.getPendientes.bind(ctrl));
router.put('/usuarios/:id/estado', ctrl.setEstadoUsuario.bind(ctrl));
router.put('/usuarios/:id/roles', ctrl.setRoles.bind(ctrl));
router.put('/usuarios/:id/datos', ctrl.actualizarDatosSensibles.bind(ctrl));
router.post('/usuarios/:id/staff', ctrl.asignarStaff.bind(ctrl));
router.put('/staff/:id', ctrl.actualizarStaff.bind(ctrl));
router.get('/notificaciones', ctrl.getNotificaciones.bind(ctrl));
router.get('/configuracion', ctrl.getConfiguracion.bind(ctrl));

router.put('/configuracion',
  ...uploadMultipleAndProcess([
    { name: 'logo_claro', tipo: 'logo' },
    { name: 'logo_oscuro', tipo: 'logo' }
  ]),
  ctrl.setConfiguracion.bind(ctrl)
);

router.get('/dashboard', ctrl.getDashboard.bind(ctrl));
router.get('/usuarios/:id/apto', ctrl.getAptoFisico.bind(ctrl));
router.put('/usuarios/:id/apto', ctrl.setAptoFisico.bind(ctrl));

// ✅ RUTA FALTANTE: actividades inscriptas de un usuario cliente
router.get('/usuarios/:id/actividades', ctrl.getActividadesUsuario.bind(ctrl));

router.get('/pedidos', ctrl.getPedidos.bind(ctrl));
router.put('/pedidos/:id/estado', ctrl.updatePedidoEstado.bind(ctrl));
router.delete('/pedidos/:id', ctrl.deletePedido.bind(ctrl));

export default router;