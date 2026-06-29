// src/services/TiendaService.js
import db from '../config/database.js';

export class TiendaService {
  async getEstado() {
    const row = await db.queryOne("SELECT valor FROM configuracion WHERE clave = 'tienda_activa'");
    return { activa: row?.valor === '1' };
  }

  async setEstado(activa) {
    const val = activa ? '1' : '0';
    await db.query(
      "INSERT INTO configuracion (clave, valor) VALUES ('tienda_activa', ?) ON DUPLICATE KEY UPDATE valor = ?",
      [val, val]
    );
  }

  async getCategorias(soloActivas = false) {
    const where = soloActivas ? 'WHERE activa = 1' : '';
    return db.query(`SELECT * FROM categoria ${where} ORDER BY nombre`);
  }

  async getCategoriaById(id) {
    return db.queryOne('SELECT * FROM categoria WHERE id_categoria = ?', [id]);
  }

  async crearCategoria(data) {
    const { nombre, descripcion, imagen_url } = data;
    const result = await db.query(
      'INSERT INTO categoria (nombre, descripcion, imagen_url) VALUES (?, ?, ?)',
      [nombre, descripcion || null, imagen_url || null]
    );
    return { id: result.insertId };
  }

  async actualizarCategoria(id, data) {
    const allowed = ['nombre', 'descripcion', 'imagen_url', 'activa'];
    const fields = Object.keys(data).filter(k => allowed.includes(k));
    if (!fields.length) return;
    await db.query(
      `UPDATE categoria SET ${fields.map(f => f + ' = ?').join(', ')} WHERE id_categoria = ?`,
      [...fields.map(f => data[f]), id]
    );
  }

  async eliminarCategoria(id) {
    await db.query('DELETE FROM categoria WHERE id_categoria = ?', [id]);
  }

  async getSubcategorias(catId = null) {
    if (catId) {
      return db.query('SELECT * FROM subcategoria WHERE id_categoria = ? AND activa = 1 ORDER BY nombre', [catId]);
    }
    return db.query(`
      SELECT s.*, c.nombre AS categoria_nombre
      FROM subcategoria s
      JOIN categoria c ON s.id_categoria = c.id_categoria
      ORDER BY s.nombre
    `);
  }

  async crearSubcategoria(data) {
    const result = await db.query(
      'INSERT INTO subcategoria (id_categoria, nombre) VALUES (?, ?)',
      [data.id_categoria, data.nombre]
    );
    return { id: result.insertId };
  }

  async actualizarSubcategoria(id, data) {
    await db.query('UPDATE subcategoria SET nombre = ? WHERE id_subcategoria = ?', [data.nombre, id]);
  }

  async getProductos(soloActivos = true) {
    const where = soloActivos ? 'WHERE p.activo = 1' : '';
    return db.query(`SELECT * FROM producto ${where} ORDER BY nombre`);
  }

  async getProductoById(id) {
    return db.queryOne('SELECT * FROM producto WHERE id_producto = ?', [id]);
  }

  async getProductosPorCategoria(catId) {
    return db.query('SELECT * FROM producto WHERE id_categoria = ? AND activo = 1 ORDER BY nombre', [catId]);
  }

  async buscarProductos(q) {
    const like = `%${q}%`;
    return db.query(
      'SELECT * FROM producto WHERE activo = 1 AND (nombre LIKE ? OR descripcion LIKE ? OR marca LIKE ?) LIMIT 20',
      [like, like, like]
    );
  }

  async crearProducto(data) {
    const { id_categoria, id_subcategoria, nombre, descripcion, precio, stock, marca, imagen_url } = data;
    const result = await db.query(
      `INSERT INTO producto (id_categoria, id_subcategoria, nombre, descripcion, precio, stock, marca, imagen_url)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id_categoria || null, id_subcategoria || null, nombre, descripcion || null,
       precio, stock || 0, marca || null, imagen_url || null]
    );
    return { id: result.insertId };
  }

  async actualizarProducto(id, data) {
    const allowed = ['nombre','descripcion','precio','stock','marca','id_categoria',
                     'id_subcategoria','imagen_url','activo'];
    const fields = Object.keys(data).filter(k => allowed.includes(k));
    if (!fields.length) return;
    await db.query(
      `UPDATE producto SET ${fields.map(f => f + ' = ?').join(', ')} WHERE id_producto = ?`,
      [...fields.map(f => data[f]), id]
    );
  }

  async eliminarProducto(id) {
    await db.query('UPDATE producto SET activo = 0 WHERE id_producto = ?', [id]);
  }
}