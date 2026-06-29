// src/repositories/ClienteRepository.js
import db from '../config/database.js';

export class ClienteRepository {
  async findByUsuario(userId) {
    return db.query(`
      SELECT c.*, a.nombre_actividad, a.precio_mensual, a.imagen_url, a.dias, a.horario
      FROM cliente c
      JOIN actividad a ON c.id_actividad = a.id_actividad
      WHERE c.id_usuario = ?
    `, [userId]);
  }

  async findOne(userId, actividadId) {
    return db.queryOne(
      'SELECT * FROM cliente WHERE id_usuario = ? AND id_actividad = ?',
      [userId, actividadId]
    );
  }

  async inscribir(userId, actividadId) {
    const existing = await this.findOne(userId, actividadId);
    if (!existing) {
      await db.query(
        'INSERT INTO cliente (id_usuario, id_actividad) VALUES (?, ?)',
        [userId, actividadId]
      );
    }
  }

  async pagarMensualidad(userId, actividadId) {
    const venc = new Date();
    venc.setDate(venc.getDate() + 30);
    await db.query(
      `UPDATE cliente SET pago_mensual = 'SI', fecha_vencimiento = ?
       WHERE id_usuario = ? AND id_actividad = ?`,
      [venc.toISOString().split('T')[0], userId, actividadId]
    );
  }

  async setAptitudFisica(userId, actividadId, aptitud) {
    await db.query(
      'UPDATE cliente SET aptitud_fisica = ? WHERE id_usuario = ? AND id_actividad = ?',
      [aptitud, userId, actividadId]
    );
  }

  async checkVencidas() {
    await db.query(`
      UPDATE cliente SET pago_mensual = 'NO'
      WHERE pago_mensual = 'SI' AND fecha_vencimiento < CURDATE()
    `);
  }
}