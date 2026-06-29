// src/entities/Producto.js
export class Producto {
  constructor(data = {}) {
    this.id_producto      = data.id_producto || null;
    this.id_categoria     = data.id_categoria || null;
    this.id_subcategoria  = data.id_subcategoria || null;
    this.nombre           = data.nombre || '';
    this.descripcion      = data.descripcion || null;
    this.precio           = data.precio || 0;
    this.stock            = data.stock || 0;
    this.marca            = data.marca || null;
    this.imagen_url       = data.imagen_url || null;
    this.activo           = data.activo !== undefined ? data.activo : 1;
  }

  isActive()    { return this.activo === 1 || this.activo === true; }
  hasStock()    { return this.stock > 0; }
  hasStock(qty) { return this.stock >= qty; }
}