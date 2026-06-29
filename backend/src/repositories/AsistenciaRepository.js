// src/repositories/AsistenciaRepository.js
import db from '../config/database.js';

export class AsistenciaRepository {
  async findPendientes() {
    return db.query(`
      SELECT a.*, u.nombre, u.apellido, u.login, u.cuit_dni
      FROM asistencia a
      JOIN usuario u ON a.usuario_id = u.id_usuario
      WHERE a.estado = 'PENDIENTE' OR a.estado_salida = 'PENDIENTE'
      ORDER BY a.fecha_solicitud DESC
    `);
  }

  async findByUsuario(userId, dias = 30) {
    return db.query(`
      SELECT * FROM asistencia
      WHERE usuario_id = ?
        AND fecha_solicitud >= DATE_SUB(NOW(), INTERVAL ? DAY)
      ORDER BY hora_entrada DESC
    `, [userId, dias]);
  }

  async findById(id) {
    return db.queryOne('SELECT * FROM asistencia WHERE id_asistencia = ?', [id]);
  }

  async create(userId) {
    const result = await db.query(
      `INSERT INTO asistencia (usuario_id, hora_entrada, estado, fecha_solicitud)
       VALUES (?, NOW(3), 'PENDIENTE', NOW())`, [userId]
    );
    return result.insertId;
  }

  async admitir(id, observacion = null) {
    await db.query(
      `UPDATE asistencia SET estado = 'ADMITIDA', hora_entrada = NOW(3), observacion = ?
       WHERE id_asistencia = ?`, [observacion, id]
    );
  }

  async denegar(id, observacion = null) {
    await db.query(
      `UPDATE asistencia SET estado = 'DENEGADA', observacion = ?
       WHERE id_asistencia = ?`, [observacion, id]
    );
  }

  async solicitarSalida(id) {
    await db.query(
      `UPDATE asistencia SET hora_salida = NOW(3), estado_salida = 'PENDIENTE'
       WHERE id_asistencia = ?`, [id]
    );
  }

  async registrarSalida(id) {
    await db.query(`
      UPDATE asistencia
      SET estado_salida = 'REGISTRADA',
          horas = TIMESTAMPDIFF(MINUTE, hora_entrada, hora_salida) / 60
      WHERE id_asistencia = ?
    `, [id]);
  }

  async rechazarSalida(id) {
    await db.query(
      `UPDATE asistencia SET estado_salida = 'RECHAZADA', hora_salida = NULL
       WHERE id_asistencia = ?`, [id]
    );
  }

  async findActiveByUsuario(userId) {
    return db.queryOne(`
      SELECT * FROM asistencia
      WHERE usuario_id = ? AND estado = 'ADMITIDA' AND hora_salida IS NULL
      ORDER BY hora_entrada DESC LIMIT 1
    `, [userId]);
  }

  async createAdminEntry(userId) {
    const result = await db.query(
      `INSERT INTO asistencia (usuario_id, hora_entrada, estado)
       VALUES (?, NOW(3), 'ADMITIDA')`, [userId]
    );
    return result.insertId;
  }
}