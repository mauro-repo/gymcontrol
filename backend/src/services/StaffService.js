// src/services/StaffService.js
import db from '../config/database.js';

export class StaffService {
  async getAll() {
    const staff = await db.query(`
      SELECT u.id_usuario, u.nombre, u.apellido, u.foto,
             s.descripcion, s.sueldo_por_hora, s.mensualidad_pagada,
             s.es_profesor, s.es_personal
      FROM staff s
      JOIN usuario u ON s.id_usuario = u.id_usuario
      WHERE u.estado = 'ACTIVO'
      ORDER BY u.nombre
    `);

    for (const s of staff) {
      if (s.es_profesor) {
        s.actividades = await db.query(`
          SELECT a.id_actividad, a.nombre_actividad, a.precio_mensual, a.dias, a.horario
          FROM actividad_profesor ap
          JOIN actividad a ON ap.id_actividad = a.id_actividad
          WHERE ap.id_profesor = ?
        `, [s.id_usuario]);
      } else {
        s.actividades = [];
      }
    }
    return staff;
  }

  async getById(id) {
    const s = await db.queryOne(`
      SELECT u.id_usuario, u.nombre, u.apellido, u.foto,
             s.descripcion, s.sueldo_por_hora, s.mensualidad_pagada,
             s.es_profesor, s.es_personal
      FROM staff s
      JOIN usuario u ON s.id_usuario = u.id_usuario
      WHERE s.id_usuario = ?
    `, [id]);

    if (!s) return null;

    s.actividades = await db.query(`
      SELECT a.id_actividad, a.nombre_actividad, a.precio_mensual
      FROM actividad_profesor ap
      JOIN actividad a ON ap.id_actividad = a.id_actividad
      WHERE ap.id_profesor = ?
    `, [s.id_usuario]);

    return s;
  }

  async upsert(userId, data) {
    const { descripcion, sueldo_por_hora, es_profesor, es_personal } = data;
    const existing = await db.queryOne('SELECT * FROM staff WHERE id_usuario = ?', [userId]);
    if (existing) {
      await db.query(
        'UPDATE staff SET descripcion = ?, sueldo_por_hora = ?, es_profesor = ?, es_personal = ? WHERE id_usuario = ?',
        [descripcion || null, sueldo_por_hora || null, es_profesor ? 1 : 0, es_personal ? 1 : 0, userId]
      );
    } else {
      await db.query(
        'INSERT INTO staff (id_usuario, descripcion, sueldo_por_hora, es_profesor, es_personal) VALUES (?, ?, ?, ?, ?)',
        [userId, descripcion || null, sueldo_por_hora || null, es_profesor ? 1 : 0, es_personal ? 1 : 0]
      );
    }
  }

  async actualizarAdmin(userId, data) {
    const { sueldo_por_hora, mensualidad_pagada, descripcion } = data;
    await db.query(
      'UPDATE staff SET sueldo_por_hora = ?, mensualidad_pagada = ?, descripcion = ? WHERE id_usuario = ?',
      [sueldo_por_hora, mensualidad_pagada, descripcion, userId]
    );
  }
}