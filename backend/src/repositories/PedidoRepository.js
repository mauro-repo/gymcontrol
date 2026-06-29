// src/repositories/PedidoRepository.js
import db from '../config/database.js';

export class PedidoRepository {
  async create(data) {
    const { id_usuario, total, estado, metodo_pago, nombre_comprador, email_comprador } = data;
    const result = await db.query(
      `INSERT INTO pedido (id_usuario, total, estado, metodo_pago, nombre_comprador, email_comprador)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [id_usuario || null, total, estado || 'Pendiente', metodo_pago || null,
       nombre_comprador || null, email_comprador || null]
    );
    return result.insertId;
  }

  async addDetalle(pedidoId, idProducto, cantidad, precioUnitario) {
    await db.query(
      `INSERT INTO detalle_pedido (id_pedido, id_producto, cantidad, precio_unitario)
       VALUES (?, ?, ?, ?)`,
      [pedidoId, idProducto, cantidad, precioUnitario]
    );
  }

  async findByUsuario(userId, limit = 5) {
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

  async findAll() {
    return db.query(`
      SELECT p.*, u.nombre, u.apellido
      FROM pedido p
      LEFT JOIN usuario u ON p.id_usuario = u.id_usuario
      ORDER BY p.fecha_pedido DESC
    `);
  }

  async updateEstado(id, estado) {
    await db.query('UPDATE pedido SET estado = ? WHERE id_pedido = ?', [estado, id]);
  }
}