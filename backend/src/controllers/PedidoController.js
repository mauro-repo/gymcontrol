// src/controllers/PedidoController.js
import { ResponseUtils } from '../utils/response.utils.js';
import db from '../config/database.js';

export class PedidoController {
  async crear(req, res) {
    try {
      const { nombre_comprador, email_comprador, metodo_pago, items } = req.body;
      if (!items?.length) return ResponseUtils.error(res, 'Sin productos', 400);
      const userId = req.user?.id || null;
      // Calcular total
      let total = 0;
      for (const item of items) total += item.precio_unitario * item.cantidad;
      const r = await db.query(
        'INSERT INTO pedido (id_usuario, total, estado, metodo_pago, nombre_comprador, email_comprador) VALUES (?,?,"Pendiente",?,?,?)',
        [userId, total, metodo_pago, nombre_comprador, email_comprador]
      );
      const pedidoId = r.insertId;
      for (const item of items) {
        await db.query('INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario) VALUES (?,?,?,?)', [pedidoId, item.id_producto, item.cantidad, item.precio_unitario]);
        await db.query('UPDATE producto SET stock=stock-? WHERE id_producto=? AND stock>=?', [item.cantidad, item.id_producto, item.cantidad]);
      }
      return ResponseUtils.success(res, { id: pedidoId }, 'Pedido creado', 201);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async getMios(req, res) {
    try {
      const pedidos = await db.query(
        'SELECT p.*, GROUP_CONCAT(CONCAT(pr.nombre," x",dp.cantidad) SEPARATOR ", ") as detalle FROM pedido p LEFT JOIN detalle_pedido dp ON p.id_pedido=dp.id_pedido LEFT JOIN producto pr ON dp.id_producto=pr.id_producto WHERE p.id_usuario=? GROUP BY p.id_pedido ORDER BY p.fecha_pedido DESC LIMIT 5',
        [req.user.id]
      );
      return ResponseUtils.success(res, pedidos);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }
}