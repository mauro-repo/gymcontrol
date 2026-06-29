// services/cart.service.js
import { cartStore } from '../core/store.js';
import { bus } from '../core/events.js';

export class CartService {
  addItem(producto, cantidad = 1) {
    const items = [...(cartStore.get('items') || [])];
    const existing = items.find(i => String(i.id) === String(producto.id_producto));
    if (existing) {
      existing.cantidad += cantidad;
    } else {
      items.push({
        id:      String(producto.id_producto),
        nombre:  producto.nombre,
        precio:  Number(producto.precio),
        imagen:  producto.imagen_url || '',
        marca:   producto.marca || '',
        cantidad
      });
    }
    this._save(items);
    bus.emit('cart:updated', { items });
  }

  removeItem(id) {
    const items = (cartStore.get('items') || []).filter(i => String(i.id) !== String(id));
    this._save(items);
    bus.emit('cart:updated', { items });
  }

  updateQty(id, cantidad) {
    if (cantidad <= 0) { this.removeItem(id); return; }
    const items = [...(cartStore.get('items') || [])];
    const item = items.find(i => String(i.id) === String(id));
    if (item) item.cantidad = cantidad;
    this._save(items);
    bus.emit('cart:updated', { items });
  }

  clear() {
    this._save([]);
    bus.emit('cart:updated', { items: [] });
  }

  getItems()  { return cartStore.get('items') || []; }
  getTotal()  { return this.getItems().reduce((s, i) => s + i.precio * i.cantidad, 0); }
  getCount()  { return this.getItems().reduce((s, i) => s + i.cantidad, 0); }

  _save(items) {
    const total = items.reduce((s, i) => s + i.precio * i.cantidad, 0);
    cartStore.set('items', items);
    cartStore.set('total', total);
    localStorage.setItem('gc_cart', JSON.stringify(items));
  }

  restoreCart() {
    try {
      const saved = localStorage.getItem('gc_cart');
      if (saved) {
        const items = JSON.parse(saved);
        this._save(items);
      }
    } catch {}
  }
}

export const cartService = new CartService();