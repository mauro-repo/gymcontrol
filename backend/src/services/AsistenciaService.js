// src/services/AsistenciaService.js
import db from '../config/database.js';

export class AsistenciaService {
  async _validarCliente(userId) {
    const cliente = await db.queryOne(
      `SELECT id_actividad, aptitud_fisica, fecha_vencimiento_apto, pago_mensual, fecha_vencimiento
       FROM cliente WHERE id_usuario = ? LIMIT 1`, [userId]
    );
    if (!cliente) return null; 

    if (cliente.aptitud_fisica === 'NO APTO') throw new Error('No puede ingresar, apto físico NO APTO');
    if (cliente.fecha_vencimiento_apto && new Date(cliente.fecha_vencimiento_apto) < new Date()) {
      throw new Error('No puede ingresar, apto físico vencido');
    }

    const actividadesPagadas = await db.query(
      `SELECT id_actividad FROM cliente WHERE id_usuario = ? AND pago_mensual = 'SI' AND fecha_vencimiento >= CURDATE()`,
      [userId]
    );
    if (actividadesPagadas.length === 0) throw new Error('No puede ingresar, pago de actividad/es vencido');
    return true;
  } 

  async solicitarEntrada(userId, cuit_dni) {
    const user = await db.queryOne('SELECT * FROM usuario WHERE id_usuario = ? AND cuit_dni = ?', [userId, cuit_dni]);
    if (!user) throw new Error('CUIT/DNI incorrecto');

    const roles = await db.query(
      `SELECT r.nombre_rol FROM usuario_rol ur JOIN rol r ON ur.id_rol = r.id_rol WHERE ur.id_usuario = ?`, [userId]
    );
    const esCliente = roles.some(r => r.nombre_rol === 'CLIENTE');
    if (esCliente) await this._validarCliente(userId);

    const result = await db.query(
      `INSERT INTO asistencia (usuario_id, hora_entrada, estado, fecha_solicitud) VALUES (?, NOW(3), 'PENDIENTE', NOW())`, 
      [userId]
    );
    return { id: result.insertId, message: 'Solicitud de entrada enviada. Aguarde aprobación.' };
  }

  async registrarSalidaManual(cuit_dni) {
    const user = await db.queryOne('SELECT * FROM usuario WHERE cuit_dni = ?', [cuit_dni]);
    if (!user) throw new Error('Usuario no encontrado con ese CUIT/DNI');
    
    const asistencia = await db.queryOne(
        `SELECT * FROM asistencia 
         WHERE usuario_id = ? AND estado = 'ADMITIDA' AND hora_salida IS NULL 
         ORDER BY hora_entrada DESC LIMIT 1`,
        [user.id_usuario]
    );
    if (!asistencia) throw new Error('No hay entrada activa para este usuario');
    
    // ✅ CAMBIO: Ahora se marca la hora de salida pero con estado_salida PENDIENTE
    // para que aparezca en la lista de pendientes de salida y el admin pueda registrarla o rechazarla
    await db.query(
        `UPDATE asistencia 
         SET hora_salida = NOW(3), estado_salida = 'PENDIENTE' 
         WHERE id_asistencia = ?`,
        [asistencia.id_asistencia]
    );
    return { id: asistencia.id_asistencia, usuario: user.nombre + ' ' + user.apellido };
  }

  async getPendientes() {
    return db.query(`SELECT a.*, u.nombre, u.apellido, u.login, u.cuit_dni FROM asistencia a JOIN usuario u ON a.usuario_id = u.id_usuario WHERE a.estado = 'PENDIENTE' OR a.estado_salida = 'PENDIENTE' ORDER BY a.fecha_solicitud DESC`);
  }

  async getByUsuario(userId, dias = 30) {
    return db.query(`SELECT * FROM asistencia WHERE usuario_id = ? AND fecha_solicitud >= DATE_SUB(NOW(), INTERVAL ? DAY) ORDER BY hora_entrada DESC`, [userId, dias]);
  }

  async registrarPorAdmin(cuit_dni) {
    const user = await db.queryOne('SELECT * FROM usuario WHERE cuit_dni = ?', [cuit_dni]);
    if (!user) throw new Error('Usuario no encontrado con ese CUIT/DNI');
    
    // ✅ CAMBIO: Ahora se crea con estado PENDIENTE (no ADMITIDA)
    // para que aparezca en la lista de pendientes y el admin pueda admitirla o denegarla
    const result = await db.query(
        `INSERT INTO asistencia (usuario_id, hora_entrada, estado, fecha_solicitud) 
         VALUES (?, NOW(3), 'PENDIENTE', NOW())`,
        [user.id_usuario]
    );
    return { id: result.insertId, usuario: user.nombre + ' ' + user.apellido };
  }

  async admitir(id, obs) { await db.query(`UPDATE asistencia SET estado = 'ADMITIDA', hora_entrada = NOW(3), observacion = ? WHERE id_asistencia = ?`, [obs, id]); }
  async denegar(id, obs) { await db.query(`UPDATE asistencia SET estado = 'DENEGADA', observacion = ? WHERE id_asistencia = ?`, [obs, id]); }
  async registrarSalida(id) { await db.query(`UPDATE asistencia SET estado_salida = 'REGISTRADA', horas = TIMESTAMPDIFF(MINUTE, hora_entrada, hora_salida)/60 WHERE id_asistencia = ?`, [id]); }
  async rechazarSalida(id) { await db.query(`UPDATE asistencia SET estado_salida = 'RECHAZADA', hora_salida = NULL WHERE id_asistencia = ?`, [id]); }
}