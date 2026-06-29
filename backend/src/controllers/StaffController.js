// src/controllers/StaffController.js
import { ResponseUtils } from '../utils/response.utils.js';
import db from '../config/database.js';

export class StaffController {
  async getAll(req, res) {
    try {
      const staff = await db.query(`
        SELECT u.id_usuario, u.nombre, u.apellido, u.foto, s.descripcion, s.es_profesor, s.es_personal
        FROM staff s JOIN usuario u ON s.id_usuario = u.id_usuario
        WHERE u.estado = 'ACTIVO'
        ORDER BY u.nombre
      `);
      // Agregar actividades de cada profesor
      for (const s of staff) {
        if (s.es_profesor) {
          s.actividades = await db.query(`
            SELECT a.id_actividad, a.nombre_actividad, a.precio_mensual
            FROM actividad_profesor ap JOIN actividad a ON ap.id_actividad = a.id_actividad
            WHERE ap.id_profesor = ?
          `, [s.id_usuario]);
        } else { s.actividades = []; }
      }
      return ResponseUtils.success(res, staff);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async getById(req, res) {
    try {
      const s = await db.queryOne(`
        SELECT u.id_usuario, u.nombre, u.apellido, u.foto, s.descripcion, s.es_profesor, s.es_personal
        FROM staff s JOIN usuario u ON s.id_usuario = u.id_usuario
        WHERE u.id_usuario = ?
      `, [req.params.id]);
      if (!s) return ResponseUtils.notFound(res);
      s.actividades = await db.query(`
        SELECT a.id_actividad, a.nombre_actividad, a.precio_mensual
        FROM actividad_profesor ap JOIN actividad a ON ap.id_actividad=a.id_actividad
        WHERE ap.id_profesor=?
      `, [s.id_usuario]);
      return ResponseUtils.success(res, s);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }
}