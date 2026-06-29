// src/services/ActividadService.js
import db from '../config/database.js';

export class ActividadService {
  async getAll() {
    return db.query(`
      SELECT a.*,
        GROUP_CONCAT(DISTINCT CONCAT(u.nombre,' ',u.apellido) SEPARATOR ', ') AS profesores,
        GROUP_CONCAT(DISTINCT u.id_usuario SEPARATOR ',') AS profesores_ids
      FROM actividad a
      LEFT JOIN actividad_profesor ap ON a.id_actividad = ap.id_actividad
      LEFT JOIN usuario u ON ap.id_profesor = u.id_usuario
      GROUP BY a.id_actividad
      ORDER BY a.nombre_actividad
    `);
  }

  async getById(id) {
    const actividad = await db.queryOne(
      `SELECT a.*, GROUP_CONCAT(DISTINCT CONCAT(u.nombre,' ',u.apellido) SEPARATOR ', ') AS profesores
       FROM actividad a
       LEFT JOIN actividad_profesor ap ON a.id_actividad = ap.id_actividad
       LEFT JOIN usuario u ON ap.id_profesor = u.id_usuario
       WHERE a.id_actividad = ?
       GROUP BY a.id_actividad`, [id]
    );
    if (!actividad) return null;
    const profs = await db.query(
      `SELECT u.id_usuario, u.nombre, u.apellido, u.foto, s.descripcion
       FROM actividad_profesor ap
       JOIN usuario u ON ap.id_profesor = u.id_usuario
       LEFT JOIN staff s ON u.id_usuario = s.id_usuario
       WHERE ap.id_actividad = ?`, [id]
    );
    actividad.profesores_detalle = profs;
    return actividad;
  }

  async create(data) {
    const { nombre_actividad, descripcion, dias, horario, duracion, sueldo_por_hora, precio_mensual, imagen_url } = data;
    const result = await db.query(
      `INSERT INTO actividad (nombre_actividad, descripcion, dias, horario, duracion, sueldo_por_hora, precio_mensual, imagen_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [nombre_actividad, descripcion, dias, horario, duracion || null, sueldo_por_hora || 0, precio_mensual || 0, imagen_url || null]
    );
    return { id: result.insertId };
  }

  async update(id, data) {
    const allowed = ['nombre_actividad','descripcion','dias','horario','duracion','sueldo_por_hora','precio_mensual','imagen_url','activa'];
    const fields = Object.keys(data).filter(k => allowed.includes(k));
    if (!fields.length) return;
    const sql = `UPDATE actividad SET ${fields.map(f => f+' = ?').join(', ')} WHERE id_actividad = ?`;
    await db.query(sql, [...fields.map(f => data[f]), id]);
  }

  async delete(id) {
    await db.query('DELETE FROM actividad WHERE id_actividad = ?', [id]);
  }

  async vincularProfesor(actividadId, profesorId) {
    const staff = await db.queryOne('SELECT * FROM staff WHERE id_usuario = ? AND es_profesor = 1', [profesorId]);
    if (!staff) throw new Error('El usuario no es un profesor del staff');
    await db.query('INSERT IGNORE INTO actividad_profesor (id_actividad, id_profesor) VALUES (?, ?)', [actividadId, profesorId]);
  }

  async desvincularProfesor(actividadId, profesorId) {
    await db.query('DELETE FROM actividad_profesor WHERE id_actividad = ? AND id_profesor = ?', [actividadId, profesorId]);
  }
}