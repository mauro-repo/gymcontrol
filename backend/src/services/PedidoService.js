// src/services/PedidoService.js
import db from '../config/database.js';

export class PedidoService {
  async crear(data) {
    const { nombre_comprador, email_comprador, metodo_pago, items, userId = null } = data;
    if (!items?.length) throw new Error('El pedido no tiene productos');

    let total = 0;
    for (const item of items) total += item.precio_unitario * item.cantidad;

    const result = await db.query(
      `INSERT INTO pedido (id_usuario, total, estado, metodo_pago, nombre_comprador, email_comprador)
       VALUES (?, ?, 'Pendiente', ?, ?, ?)`,
      [userId, total, metodo_pago || null, nombre_comprador || null, email_comprador || null]
    );
    const pedidoId = result.insertId;

    for (const item of items) {
      await db.query(
        'INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario) VALUES (?, ?, ?, ?)',
        [pedidoId, item.id_producto, item.cantidad, item.precio_unitario]
      );
      await db.query(
        'UPDATE producto SET stock = stock - ? WHERE id_producto = ? AND stock >= ?',
        [item.cantidad, item.id_producto, item.cantidad]
      );
    }

    return { id: pedidoId, total };
  }

  async getMisPedidos(userId, limit = 5) {
    return db.query(`
      SELECT p.*,
        GROUP_CONCAT(CONCAT(pr.nombre,' x',dp.cantidad) SEPARATOR ', ') AS detalle
      FROM pedido p
      LEFT JOIN detalle_pedido dp ON p.id_pedido = dp.id_pedido
      LEFT JOIN producto pr ON dp.id_producto = pr.id_producto
      WHERE p.id_usuario = ?
      GROUP BY p.id_pedido
      ORDER BY p.fecha_pedido DESC
      LIMIT ?
    `, [userId, limit]);
  }

  async getAll() {
    return db.query(`
      SELECT p.*, u.nombre, u.apellido
      FROM pedido p LEFT JOIN usuario u ON p.id_usuario = u.id_usuario
      ORDER BY p.fecha_pedido DESC
    `);
  }

  async updateEstado(pedidoId, estado) {
    await db.query('UPDATE pedido SET estado = ? WHERE id_pedido = ?', [estado, pedidoId]);
  }
}