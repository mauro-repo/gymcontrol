// src/services/NotificacionService.js
import db from '../config/database.js';

export class NotificacionService {
  async crear(userId, mensaje, tipo = 'INFO') {
    await db.query(
      'INSERT INTO notificacion (id_usuario, mensaje, tipo) VALUES (?, ?, ?)',
      [userId, mensaje, tipo]
    );
  }

  async getByUsuario(userId, limit = 20) {
    return db.query(
      'SELECT * FROM notificacion WHERE id_usuario = ? ORDER BY fecha DESC LIMIT ?',
      [userId, limit]
    );
  }

  async marcarLeida(notifId, userId) {
    await db.query(
      'UPDATE notificacion SET leida = 1 WHERE id_notificacion = ? AND id_usuario = ?',
      [notifId, userId]
    );
  }

  async marcarTodasLeidas(userId) {
    await db.query(
      'UPDATE notificacion SET leida = 1 WHERE id_usuario = ?', [userId]
    );
  }

  async countUnread(userId) {
    const row = await db.queryOne(
      'SELECT COUNT(*) AS c FROM notificacion WHERE id_usuario = ? AND leida = 0', [userId]
    );
    return row?.c || 0;
  }
}