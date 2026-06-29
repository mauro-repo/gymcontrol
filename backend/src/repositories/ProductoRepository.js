// src/repositories/ProductoRepository.js
import db from '../config/database.js';

export class ProductoRepository {
  async findAll(soloActivos = true) {
    const where = soloActivos ? 'WHERE p.activo = 1' : '';
    return db.query(`
      SELECT p.*, c.nombre AS categoria_nombre, s.nombre AS subcategoria_nombre
      FROM producto p
      LEFT JOIN categoria c ON p.id_categoria = c.id_categoria
      LEFT JOIN subcategoria s ON p.id_subcategoria = s.id_subcategoria
      ${where}
      ORDER BY p.nombre
    `);
  }

  async findById(id) {
    return db.queryOne('SELECT * FROM producto WHERE id_producto = ?', [id]);
  }

  async findByCategoria(catId) {
    return db.query('SELECT * FROM producto WHERE id_categoria = ? AND activo = 1 ORDER BY nombre', [catId]);
  }

  async search(q) {
    const like = `%${q}%`;
    return db.query(
      'SELECT * FROM producto WHERE activo = 1 AND (nombre LIKE ? OR descripcion LIKE ? OR marca LIKE ?) LIMIT 20',
      [like, like, like]
    );
  }

  async create(data) {
    const { id_categoria, id_subcategoria, nombre, descripcion, precio, stock, marca, imagen_url } = data;
    const result = await db.query(
      `INSERT INTO producto (id_categoria, id_subcategoria, nombre, descripcion, precio, stock, marca, imagen_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id_categoria || null, id_subcategoria || null, nombre, descripcion || null,
       precio, stock || 0, marca || null, imagen_url || null]
    );
    return result.insertId;
  }

  async update(id, data) {
    const allowed = ['nombre','descripcion','precio','stock','marca','id_categoria',
                     'id_subcategoria','imagen_url','activo'];
    const fields = Object.keys(data).filter(k => allowed.includes(k));
    if (!fields.length) return;
    await db.query(
      `UPDATE producto SET ${fields.map(f => f + ' = ?').join(', ')} WHERE id_producto = ?`,
      [...fields.map(f => data[f]), id]
    );
  }

  async softDelete(id) {
    await db.query('UPDATE producto SET activo = 0 WHERE id_producto = ?', [id]);
  }

  async reduceStock(id, qty) {
    await db.query('UPDATE producto SET stock = stock - ? WHERE id_producto = ? AND stock >= ?', [qty, id, qty]);
  }
}