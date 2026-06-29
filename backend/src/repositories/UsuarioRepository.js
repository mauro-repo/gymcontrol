// src/repositories/UsuarioRepository.js
import db from '../config/database.js';

export class UsuarioRepository {
  async findAll() {
    return db.query(`
      SELECT u.*, GROUP_CONCAT(r.nombre_rol) as roles
      FROM usuario u
      LEFT JOIN usuario_rol ur ON u.id_usuario = ur.id_usuario
      LEFT JOIN rol r ON ur.id_rol = r.id_rol
      GROUP BY u.id_usuario
    `);
  }

  async findById(id) {
    const user = await db.queryOne(
      `SELECT u.*, GROUP_CONCAT(r.nombre_rol) as roles
       FROM usuario u
       LEFT JOIN usuario_rol ur ON u.id_usuario = ur.id_usuario
       LEFT JOIN rol r ON ur.id_rol = r.id_rol
       WHERE u.id_usuario = ?
       GROUP BY u.id_usuario`, [id]
    );
    if (user && user.roles) user.roles = user.roles.split(',');
    else if (user) user.roles = [];
    return user;
  }

  async findByLogin(login) {
    const user = await db.queryOne(
      `SELECT u.*, GROUP_CONCAT(r.nombre_rol) as roles
       FROM usuario u
       LEFT JOIN usuario_rol ur ON u.id_usuario = ur.id_usuario
       LEFT JOIN rol r ON ur.id_rol = r.id_rol 
       WHERE u.login = ?
       GROUP BY u.id_usuario`, [login]
    );
    if (user && user.roles) user.roles = user.roles.split(',');
    else if (user) user.roles = [];
    return user;
  }

  async findByCuitDni(cuit_dni) {
    return db.queryOne('SELECT * FROM usuario WHERE cuit_dni = ?', [cuit_dni]);
  }

  async create(data) {
    const { nombre, apellido, cuit_dni, genero, email, telefono, domicilio, login, password } = data;
    const result = await db.query(
      `INSERT INTO usuario (nombre, apellido, cuit_dni, genero, email, telefono, domicilio, login, password, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDIENTE')`,
      [nombre, apellido, cuit_dni, genero || null, email || null, telefono || null, domicilio || null, login, password]
    );
    return result.insertId;
  }

  async update(id, data) {
    const fields = Object.keys(data).map(k => `${k} = ?`).join(', ');
    const values = [...Object.values(data), id];
    return db.query(`UPDATE usuario SET ${fields} WHERE id_usuario = ?`, values);
  }

  async delete(id) {
    return db.query('DELETE FROM usuario WHERE id_usuario = ?', [id]);
  }

  async addRole(userId, rolId) {
    return db.query('INSERT IGNORE INTO usuario_rol (id_usuario, id_rol) VALUES (?, ?)', [userId, rolId]);
  }

  async removeRole(userId, rolId) {
    return db.query('DELETE FROM usuario_rol WHERE id_usuario = ? AND id_rol = ?', [userId, rolId]);
  }

  async setRoles(userId, rolIds) {
    await db.query('DELETE FROM usuario_rol WHERE id_usuario = ?', [userId]);
    for (const rid of rolIds) {
      await db.query('INSERT INTO usuario_rol (id_usuario, id_rol) VALUES (?, ?)', [userId, rid]);
    }
  }

  async getPending() {
    return db.query(`
      SELECT u.*, GROUP_CONCAT(r.nombre_rol) as roles
      FROM usuario u
      LEFT JOIN usuario_rol ur ON u.id_usuario = ur.id_usuario
      LEFT JOIN rol r ON ur.id_rol = r.id_rol
      WHERE u.estado = 'PENDIENTE'
      GROUP BY u.id_usuario
    `);
  }
}