// backend/src/controllers/AdminController.js
import { UsuarioRepository } from '../repositories/UsuarioRepository.js';
import { ResponseUtils } from '../utils/response.utils.js';
import db from '../config/database.js';
import { io } from '../app.js';

const usuarioRepo = new UsuarioRepository();

export class AdminController {
  async getUsuarios(req, res) {
    try {
      return ResponseUtils.success(res, await usuarioRepo.findAll());
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async getPendientes(req, res) {
    try {
      return ResponseUtils.success(res, await usuarioRepo.getPending());
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async setEstadoUsuario(req, res) {
    try {
      const { estado } = req.body;
      await usuarioRepo.update(req.params.id, { estado });
      return ResponseUtils.success(res, null, 'Estado actualizado');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async setRoles(req, res) {
    try {
      const { roles, es_profesor, es_personal } = req.body;
      const userId = req.params.id;
      const allRoles = await db.query('SELECT * FROM rol');
      const rolIds = allRoles.filter(r => roles.includes(r.nombre_rol)).map(r => r.id_rol);
      await usuarioRepo.setRoles(userId, rolIds);
      
      if (roles.includes('STAFF')) {
        const existing = await db.queryOne('SELECT * FROM staff WHERE id_usuario = ?', [userId]);
        if (existing) {
          await db.query('UPDATE staff SET es_profesor=?,es_personal=? WHERE id_usuario=?', 
            [es_profesor ? 1 : 0, es_personal ? 1 : 0, userId]);
        } else {
          await db.query('INSERT INTO staff (id_usuario,es_profesor,es_personal) VALUES (?,?,?)', 
            [userId, es_profesor ? 1 : 0, es_personal ? 1 : 0]);
        }
      }
      return ResponseUtils.success(res, null, 'Roles actualizados');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async actualizarDatosSensibles(req, res) {
    try {
      const { nombre, apellido, cuit_dni } = req.body;
      await usuarioRepo.update(req.params.id, { nombre, apellido, cuit_dni });
      return ResponseUtils.success(res, null, 'Datos actualizados');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async asignarStaff(req, res) {
    try {
      const { descripcion, sueldo_por_hora, es_profesor, es_personal } = req.body;
      const userId = req.params.id;
      const existing = await db.queryOne('SELECT * FROM staff WHERE id_usuario=?', [userId]);
      if (existing) {
        await db.query('UPDATE staff SET descripcion=?,sueldo_por_hora=?,es_profesor=?,es_personal=? WHERE id_usuario=?', 
          [descripcion, sueldo_por_hora, es_profesor ? 1 : 0, es_personal ? 1 : 0, userId]);
      } else {
        await db.query('INSERT INTO staff (id_usuario,descripcion,sueldo_por_hora,es_profesor,es_personal) VALUES (?,?,?,?,?)', 
          [userId, descripcion, sueldo_por_hora, es_profesor ? 1 : 0, es_personal ? 1 : 0]);
      }
      return ResponseUtils.success(res, null, 'Staff actualizado');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async actualizarStaff(req, res) {
    try {
      const { sueldo_por_hora, mensualidad_pagada, descripcion } = req.body;
      await db.query('UPDATE staff SET sueldo_por_hora=?,mensualidad_pagada=?,descripcion=? WHERE id_usuario=?', 
        [sueldo_por_hora, mensualidad_pagada, descripcion, req.params.id]);
      return ResponseUtils.success(res, null, 'Staff actualizado');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async getNotificaciones(req, res) {
    try {
      const notifs = await db.query('SELECT * FROM notificacion WHERE id_usuario=? ORDER BY fecha DESC', [req.user.id]);
      return ResponseUtils.success(res, notifs);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  // Lee el apto físico de un cliente (desde el primer registro de cliente si existe,
  // o devuelve 'APTO' por defecto si aún no tiene inscripciones)
  async getAptoFisico(req, res) {
    try {
      const userId = req.params.id;

      const user = await db.queryOne(
        `SELECT u.id_usuario, u.nombre, u.apellido, 
                GROUP_CONCAT(r.nombre_rol) as roles
         FROM usuario u
         LEFT JOIN usuario_rol ur ON u.id_usuario = ur.id_usuario
         LEFT JOIN rol r ON ur.id_rol = r.id_rol
         WHERE u.id_usuario = ?
         GROUP BY u.id_usuario`,
        [userId]
      );
      if (!user) return ResponseUtils.notFound(res, 'Usuario no encontrado');

      const roles = (user.roles || '').split(',');
      if (!roles.includes('CLIENTE')) {
        return ResponseUtils.error(res, 'El usuario no tiene rol de cliente', 400);
      }

      // Leer el apto del primer registro de cliente (si existe)
      const cliente = await db.queryOne(
        'SELECT aptitud_fisica, fecha_vencimiento_apto FROM cliente WHERE id_usuario = ? LIMIT 1',
        [userId]
      );

      return ResponseUtils.success(res, {
        id_usuario: userId,
        nombre: user.nombre,
        apellido: user.apellido,
        // Si no hay inscripciones aún, devolver 'APTO' como valor por defecto
        aptitud_fisica: cliente?.aptitud_fisica || 'APTO',
        fecha_vencimiento_apto: cliente?.fecha_vencimiento_apto || null
      });
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  // Actualiza el apto físico del cliente.
  // Si tiene inscripciones, actualiza todos sus registros en cliente.
  // Si NO tiene inscripciones aún, simplemente no hay nada que actualizar en BD
  // (el valor se aplicará automáticamente cuando se inscriba).
  // En ambos casos responde OK — el admin puede cambiar el estado libremente.
  async setAptoFisico(req, res) {
    try {
      const { aptitud_fisica, fecha_vencimiento_apto } = req.body;
      const userId = req.params.id;

      if (!['APTO', 'NO APTO'].includes(aptitud_fisica)) {
        return ResponseUtils.error(res, 'Estado de aptitud inválido', 400);
      }

      // Verificar que tenga rol CLIENTE
      const user = await db.queryOne(
        `SELECT GROUP_CONCAT(r.nombre_rol) as roles
         FROM usuario u
         LEFT JOIN usuario_rol ur ON u.id_usuario = ur.id_usuario
         LEFT JOIN rol r ON ur.id_rol = r.id_rol
         WHERE u.id_usuario = ?
         GROUP BY u.id_usuario`,
        [userId]
      );
      const roles = (user?.roles || '').split(',');
      if (!roles.includes('CLIENTE')) {
        return ResponseUtils.error(res, 'El usuario no tiene rol de cliente', 400);
      }

      // Si el usuario tiene inscripciones, actualizar todas sus filas en cliente
      const count = await db.queryOne('SELECT COUNT(*) as c FROM cliente WHERE id_usuario = ?', [userId]);
      if (count.c > 0) {
        await db.query(
          'UPDATE cliente SET aptitud_fisica = ?, fecha_vencimiento_apto = ? WHERE id_usuario = ?',
          [aptitud_fisica, fecha_vencimiento_apto || null, userId]
        );
      }
      // Si no tiene inscripciones, no hay filas que actualizar — y está bien.
      // Cuando el cliente se inscriba a una actividad el valor se establecerá
      // en el momento de la inscripción (ver UsuarioController.inscribirYPagar).

      return ResponseUtils.success(res, null, 'Apto físico actualizado');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  // Actividades inscriptas de un usuario cliente
  async getActividadesUsuario(req, res) {
    try {
      const rows = await db.query(
        `SELECT c.*, a.nombre_actividad, a.precio_mensual, a.imagen_url, a.dias, a.horario
         FROM cliente c 
         JOIN actividad a ON c.id_actividad = a.id_actividad
         WHERE c.id_usuario = ?
         ORDER BY a.nombre_actividad`,
        [req.params.id]
      );
      return ResponseUtils.success(res, rows);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async getPedidos(req, res) {
    try {
      const pedidos = await db.query(
        `SELECT p.*,
           GROUP_CONCAT(CONCAT(pr.nombre,' x',dp.cantidad) SEPARATOR ', ') as detalle
         FROM pedido p
         LEFT JOIN detalle_pedido dp ON p.id_pedido = dp.id_pedido
         LEFT JOIN producto pr ON dp.id_producto = pr.id_producto
         GROUP BY p.id_pedido
         ORDER BY p.fecha_pedido DESC`
      );
      return ResponseUtils.success(res, pedidos);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async updatePedidoEstado(req, res) {
    try {
      const { estado } = req.body;
      await db.query('UPDATE pedido SET estado=? WHERE id_pedido=?', [estado, req.params.id]);
      return ResponseUtils.success(res, null, 'Estado actualizado');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async deletePedido(req, res) {
    try {
      await db.query('DELETE FROM pedido WHERE id_pedido=?', [req.params.id]);
      return ResponseUtils.success(res, null, 'Pedido eliminado');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async setConfiguracion(req, res) {
    try {
      const campos = ['nombre_gimnasio', 'tienda_activa', 'whatsapp', 'telefono_gym', 'email_gym', 'domicilio_gym', 'facebook', 'instagram'];
      const updates = {};
      campos.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
      if (req.body.tienda_activa !== undefined) {
        updates.tienda_activa = req.body.tienda_activa === 'true' || req.body.tienda_activa === true ? '1' : '0';
      }
      if (req.files?.logo_claro?.[0]) updates.logo_claro = req.files.logo_claro[0].processedUrl;
      if (req.files?.logo_oscuro?.[0]) updates.logo_oscuro = req.files.logo_oscuro[0].processedUrl;
      for (const [k, v] of Object.entries(updates)) {
        await db.query('INSERT INTO configuracion (clave,valor) VALUES (?,?) ON DUPLICATE KEY UPDATE valor=?', [k, v, v]);
      }
      if (updates.tienda_activa !== undefined) {
        io.emit('tienda:estado', { activa: updates.tienda_activa === '1' });
      }
      return ResponseUtils.success(res, null, 'Configuración guardada');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async getConfiguracion(req, res) {
    try {
      const rows = await db.query('SELECT * FROM configuracion');
      const config = Object.fromEntries(rows.map(r => [r.clave, r.valor]));
      return ResponseUtils.success(res, config);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async getDashboard(req, res) {
    try {
      const [tot, pend, hoy, mes] = await Promise.all([
        db.queryOne('SELECT COUNT(*) as c FROM usuario'),
        db.queryOne("SELECT COUNT(*) as c FROM usuario WHERE estado='PENDIENTE'"),
        db.queryOne("SELECT COUNT(*) as c FROM asistencia WHERE DATE(fecha_solicitud)=CURDATE()"),
        db.queryOne("SELECT COUNT(*) as c FROM pedido WHERE MONTH(fecha_pedido)=MONTH(NOW()) AND YEAR(fecha_pedido)=YEAR(NOW())")
      ]);
      return ResponseUtils.success(res, { 
        totalUsuarios: tot.c, 
        pendientes: pend.c, 
        asistenciasHoy: hoy.c, 
        pedidosMes: mes.c 
      });
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }
}