// src/controllers/TiendaController.js
import { ResponseUtils } from '../utils/response.utils.js';
import db from '../config/database.js';

export class TiendaController {
  async getEstado(req, res) {
    try {
      const row = await db.queryOne("SELECT valor FROM configuracion WHERE clave='tienda_activa'");
      return ResponseUtils.success(res, { activa: row?.valor === '1' });
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async getCategorias(req, res) {
    try {
      const cats = await db.query('SELECT * FROM categoria ORDER BY nombre');
      return ResponseUtils.success(res, cats);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async getSubcategorias(req, res) {
    try {
      const subs = await db.query('SELECT s.*, c.nombre as categoria_nombre FROM subcategoria s JOIN categoria c ON s.id_categoria=c.id_categoria ORDER BY s.nombre');
      return ResponseUtils.success(res, subs);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async getProductos(req, res) {
    try {
      const prods = await db.query('SELECT * FROM producto WHERE activo=1 ORDER BY nombre');
      return ResponseUtils.success(res, prods);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async getProductosPorCategoria(req, res) {
    try {
      const prods = await db.query('SELECT * FROM producto WHERE id_categoria=? AND activo=1 ORDER BY nombre', [req.params.id]);
      return ResponseUtils.success(res, prods);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async getProductoById(req, res) {
    try {
      const prod = await db.queryOne('SELECT * FROM producto WHERE id_producto=?', [req.params.id]);
      if (!prod) return ResponseUtils.notFound(res);
      return ResponseUtils.success(res, prod);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async buscarProductos(req, res) {
    try {
      const q = `%${req.query.q || ''}%`;
      const prods = await db.query('SELECT * FROM producto WHERE activo=1 AND (nombre LIKE ? OR descripcion LIKE ? OR marca LIKE ?) LIMIT 20', [q, q, q]);
      return ResponseUtils.success(res, prods);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

// MODIFICAR en crearCategoria, actualizarCategoria, crearProducto, actualizarProducto
// Para usar req.file.processedUrl en vez de req.file.filename

// Ejemplo crearCategoria:
 async crearCategoria(req, res) {
  try {
    const { nombre, descripcion } = req.body;
    const imagen_url = req.file?.processedUrl || null;  // ✅
    const r = await db.query('INSERT INTO categoria (nombre,descripcion,imagen_url) VALUES (?,?,?)', [nombre, descripcion, imagen_url]);
    return ResponseUtils.success(res, { id: r.insertId }, 'Categoría creada', 201);
  } catch (e) { return ResponseUtils.error(res, e.message, 400); }
 }
// Mismo patrón para actualizarCategoria, crearProducto, actualizarProducto
// Reemplazar: `/uploads/${req.file.filename}` -> req.file.processedUrl

 async actualizarCategoria(req, res) {
  try {
    const updates = { nombre: req.body.nombre, descripcion: req.body.descripcion };
    if (req.file) updates.imagen_url = req.file.processedUrl;  // ✅
    const fields = Object.keys(updates).map(k => `${k}=?`).join(',');
    await db.query(`UPDATE categoria SET ${fields} WHERE id_categoria=?`, [...Object.values(updates), req.params.id]);
    return ResponseUtils.success(res, null, 'Actualizado');
  } catch (e) { return ResponseUtils.error(res, e.message); }
 }

  async eliminarCategoria(req, res) {
    try { await db.query('DELETE FROM categoria WHERE id_categoria=?', [req.params.id]); return ResponseUtils.success(res, null, 'Eliminado'); }
    catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async crearSubcategoria(req, res) {
    try {
      const { id_categoria, nombre } = req.body;
      const r = await db.query('INSERT INTO subcategoria (id_categoria, nombre) VALUES (?,?)', [id_categoria, nombre]);
      return ResponseUtils.success(res, { id: r.insertId }, 'Subcategoría creada', 201);
    } catch (e) { return ResponseUtils.error(res, e.message, 400); }
  }

  async actualizarSubcategoria(req, res) {
    try { await db.query('UPDATE subcategoria SET nombre=? WHERE id_subcategoria=?', [req.body.nombre, req.params.id]); return ResponseUtils.success(res, null, 'Actualizado'); }
    catch (e) { return ResponseUtils.error(res, e.message); }
  }

 async crearProducto(req, res) {
  try {
    const { nombre, descripcion, precio, stock, marca, id_categoria, id_subcategoria } = req.body;
    const imagen_url = req.file?.processedUrl || req.body.imagen_url || null;  // ✅
    const r = await db.query('INSERT INTO producto (id_categoria,id_subcategoria,nombre,descripcion,precio,stock,marca,imagen_url) VALUES (?,?,?,?,?,?,?,?)', 
      [id_categoria || null, id_subcategoria || null, nombre, descripcion, precio, stock || 0, marca, imagen_url]);
    return ResponseUtils.success(res, { id: r.insertId }, 'Producto creado', 201);
  } catch (e) { return ResponseUtils.error(res, e.message, 400); }
 }

 async actualizarProducto(req, res) {
   try {
	 const allowed = ['nombre','descripcion','precio','stock','marca','id_categoria','id_subcategoria','imagen_url','activo'];
	 const body = { ...req.body };
	 if (req.file) body.imagen_url = req.file.processedUrl;  // ✅
	 if (body.id_categoria === '')    body.id_categoria = null;     // ✅ evita el error de MySQL
	 if (body.id_subcategoria === '') body.id_subcategoria = null;  // ✅ evita el error de MySQL
	 const fields = Object.keys(body).filter(k => allowed.includes(k));
	 if (!fields.length) return ResponseUtils.success(res, null, 'Sin cambios');
	 await db.query(`UPDATE producto SET ${fields.map(f => f+'=?').join(',')} WHERE id_producto=?`, [...fields.map(f => body[f]), req.params.id]);
	 return ResponseUtils.success(res, null, 'Actualizado');
   } catch (e) { return ResponseUtils.error(res, e.message); }
 }

  async eliminarProducto(req, res) {
    try { await db.query('UPDATE producto SET activo=0 WHERE id_producto=?', [req.params.id]); return ResponseUtils.success(res, null, 'Eliminado'); }
    catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async setEstado(req, res) {
    try {
      const val = req.body.activa ? '1' : '0';
      await db.query("INSERT INTO configuracion (clave,valor) VALUES ('tienda_activa',?) ON DUPLICATE KEY UPDATE valor=?", [val, val]);
      return ResponseUtils.success(res, null, 'Estado actualizado');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }
  
  async eliminarSubcategoria(req, res) {
    try {
      await db.query('DELETE FROM subcategoria WHERE id_subcategoria=?', [req.params.id]);
      return ResponseUtils.success(res, null, 'Subcategoría eliminada');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }
}