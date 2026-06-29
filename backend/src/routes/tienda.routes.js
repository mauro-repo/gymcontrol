// src/routes/tienda.routes.js
import { Router } from 'express';
import { TiendaController } from '../controllers/TiendaController.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { requireRole } from '../middlewares/role.middleware.js';
import { uploadAndProcess } from '../middlewares/upload.middleware.js';

const router = Router();
const ctrl = new TiendaController();

// Públicos
router.get('/estado', ctrl.getEstado.bind(ctrl));
router.get('/categorias', ctrl.getCategorias.bind(ctrl));
router.get('/categorias/:id/productos', ctrl.getProductosPorCategoria.bind(ctrl));
router.get('/subcategorias', ctrl.getSubcategorias.bind(ctrl));
router.get('/productos', ctrl.getProductos.bind(ctrl));
router.get('/productos/buscar', ctrl.buscarProductos.bind(ctrl));
router.get('/productos/:id', ctrl.getProductoById.bind(ctrl));

// Admin - Categorías
router.post('/categorias', authMiddleware, requireRole('ADMINISTRADOR'), ...uploadAndProcess('imagen', 'categoria'), ctrl.crearCategoria.bind(ctrl));
router.put('/categorias/:id', authMiddleware, requireRole('ADMINISTRADOR'), ...uploadAndProcess('imagen', 'categoria'), ctrl.actualizarCategoria.bind(ctrl));
router.delete('/categorias/:id', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.eliminarCategoria.bind(ctrl));

// ✅ Admin - Subcategorías (NUEVA RUTA DELETE)
router.post('/subcategorias', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.crearSubcategoria.bind(ctrl));
router.put('/subcategorias/:id', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.actualizarSubcategoria.bind(ctrl));
router.delete('/subcategorias/:id', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.eliminarSubcategoria.bind(ctrl));

// Admin - Productos
router.post('/productos', authMiddleware, requireRole('ADMINISTRADOR'), ...uploadAndProcess('imagen', 'producto'), ctrl.crearProducto.bind(ctrl));
router.put('/productos/:id', authMiddleware, requireRole('ADMINISTRADOR'), ...uploadAndProcess('imagen', 'producto'), ctrl.actualizarProducto.bind(ctrl));
router.delete('/productos/:id', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.eliminarProducto.bind(ctrl));

router.put('/estado', authMiddleware, requireRole('ADMINISTRADOR'), ctrl.setEstado.bind(ctrl));

export default router;