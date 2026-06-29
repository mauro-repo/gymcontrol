// src/services/UsuarioService.js
import { UsuarioRepository } from '../repositories/UsuarioRepository.js';
import { PasswordUtils } from '../utils/password.utils.js';
import db from '../config/database.js';

const repo = new UsuarioRepository();

export class UsuarioService {
  async getPerfil(userId) {
    const user = await repo.findById(userId);
    if (!user) throw new Error('Usuario no encontrado');
    delete user.password;
    return user;
  }

  async update(userId, requestingUserId, requestingRoles, data) {
    const isAdmin = requestingRoles?.includes('ADMINISTRADOR');
    if (String(requestingUserId) !== String(userId) && !isAdmin) {
      throw new Error('Sin permisos para modificar este usuario');
    }
    const allowed = ['email', 'telefono', 'domicilio', 'login', 'foto'];
    const body = {};
    allowed.forEach(k => { if (data[k] !== undefined) body[k] = data[k]; });
    if (Object.keys(body).length) await repo.update(userId, body);
  }

  async changePassword(userId, requestingUserId, currentPassword, newPassword) {
    if (String(requestingUserId) !== String(userId)) throw new Error('Sin permisos');
    const user = await repo.findById(userId);
    if (!user) throw new Error('Usuario no encontrado');
    const valid = await PasswordUtils.compare(currentPassword, user.password);
    if (!valid) throw new Error('Contraseña actual incorrecta');
    const hashed = await PasswordUtils.hash(newPassword);
    await repo.update(userId, { password: hashed });
  }

  async deactivate(userId, requestingUserId, requestingRoles) {
    const isAdmin = requestingRoles?.includes('ADMINISTRADOR');
    if (String(requestingUserId) !== String(userId) && !isAdmin) throw new Error('Sin permisos');
    await repo.update(userId, { estado: 'INACTIVO' });
  }

  async getActividades(userId) {
    return db.query(`
      SELECT c.*, a.nombre_actividad, a.precio_mensual, a.imagen_url, a.dias, a.horario
      FROM cliente c
      JOIN actividad a ON c.id_actividad = a.id_actividad
      WHERE c.id_usuario = ?
    `, [userId]);
  }

  async inscribirActividad(userId, actividadId) {
    const existing = await db.queryOne(
      'SELECT * FROM cliente WHERE id_usuario = ? AND id_actividad = ?', [userId, actividadId]
    );
    if (!existing) {
      await db.query('INSERT INTO cliente (id_usuario, id_actividad) VALUES (?, ?)', [userId, actividadId]);
    }
  }

  async pagarMensualidad(userId, actividadId) {
    const cli = await db.queryOne(
      'SELECT * FROM cliente WHERE id_usuario = ? AND id_actividad = ?', [userId, actividadId]
    );
    if (!cli) throw new Error('No estás inscripto en esta actividad');
    if (cli.aptitud_fisica === 'NO APTO') throw new Error('No podés pagar porque tenés aptitud física NO APTO');
    const venc = new Date();
    venc.setDate(venc.getDate() + 30);
    await db.query(
      `UPDATE cliente SET pago_mensual = 'SI', fecha_vencimiento = ?
       WHERE id_usuario = ? AND id_actividad = ?`,
      [venc.toISOString().split('T')[0], userId, actividadId]
    );
  }

  async getNotificaciones(userId) {
    return db.query(
      'SELECT * FROM notificacion WHERE id_usuario = ? ORDER BY fecha DESC LIMIT 20', [userId]
    );
  }

  async marcarNotificacionLeida(notifId, userId) {
    await db.query(
      'UPDATE notificacion SET leida = 1 WHERE id_notificacion = ? AND id_usuario = ?',
      [notifId, userId]
    );
  }
}