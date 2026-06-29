// src/repositories/StaffRepository.js
import db from '../config/database.js';

export class StaffRepository {
  async findAll() {
    return db.query(`
      SELECT u.id_usuario, u.nombre, u.apellido, u.foto, u.estado,
             s.descripcion, s.sueldo_por_hora, s.mensualidad_pagada,
             s.es_profesor, s.es_personal
      FROM staff s
      JOIN usuario u ON s.id_usuario = u.id_usuario
      WHERE u.estado = 'ACTIVO'
      ORDER BY u.nombre
    `);
  }

  async findById(userId) {
    return db.queryOne(`
      SELECT u.id_usuario, u.nombre, u.apellido, u.foto,
             s.descripcion, s.sueldo_por_hora, s.mensualidad_pagada,
             s.es_profesor, s.es_personal
      FROM staff s
      JOIN usuario u ON s.id_usuario = u.id_usuario
      WHERE s.id_usuario = ?
    `, [userId]);
  }

  async findByUsuarioId(userId) {
    return db.queryOne('SELECT * FROM staff WHERE id_usuario = ?', [userId]);
  }

  async create(data) {
    const { id_usuario, descripcion, sueldo_por_hora, es_profesor, es_personal } = data;
    await db.query(
      `INSERT INTO staff (id_usuario, descripcion, sueldo_por_hora, es_profesor, es_personal)
       VALUES (?, ?, ?, ?, ?)`,
      [id_usuario, descripcion || null, sueldo_por_hora || null,
       es_profesor ? 1 : 0, es_personal ? 1 : 0]
    );
  }

  async update(userId, data) {
    const allowed = ['descripcion','sueldo_por_hora','mensualidad_pagada','es_profesor','es_personal'];
    const fields = Object.keys(data).filter(k => allowed.includes(k));
    if (!fields.length) return;
    await db.query(
      `UPDATE staff SET ${fields.map(f => f + ' = ?').join(', ')} WHERE id_usuario = ?`,
      [...fields.map(f => data[f]), userId]
    );
  }

  async upsert(data) {
    const existing = await this.findByUsuarioId(data.id_usuario);
    if (existing) await this.update(data.id_usuario, data);
    else await this.create(data);
  }

  async getActividadesByProfesor(profesorId) {
    return db.query(`
      SELECT a.id_actividad, a.nombre_actividad, a.precio_mensual, a.dias, a.horario
      FROM actividad_profesor ap
      JOIN actividad a ON ap.id_actividad = a.id_actividad
      WHERE ap.id_profesor = ?
    `, [profesorId]);
  }
}