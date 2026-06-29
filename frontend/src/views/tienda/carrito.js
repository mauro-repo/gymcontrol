// views/tienda/carrito.js
import { cartStore } from '../../core/store.js';
import { showToast } from '../../components/gc-toast.js';
import { resolveFoto } from '../../services/api.service.js';

export default class CarritoView {
  constructor(el) { this.el = el; }

  render() {
    const items = cartStore.get('items') || [];

    if (!items.length) {
      this.el.innerHTML = `
        <div class="container section" style="text-align:center">
          <div style="font-size:5rem;margin-bottom:1rem">🛒</div>
          <h2 style="font-size:1.5rem;font-weight:700;margin-bottom:1rem">Tu carrito está vacío</h2>
          <a href="/tienda" data-link class="btn btn-primary">IR A LA TIENDA</a>
        </div>
      `;
      return;
    }

    const total = items.reduce((s, i) => s + i.precio * i.cantidad, 0);

    this.el.innerHTML = `
      <div class="container" style="padding-top:2rem;padding-bottom:4rem">
        <h1 class="section-title">Tu Carrito</h1>
        <div style="display:grid;grid-template-columns:1fr 380px;gap:2rem;margin-top:2rem" class="cart-grid">
          <div>
            <div id="cart-items">
              ${items.map((item, i) => this._itemHTML(item, i)).join('')}
            </div>
          </div>
          <div>
            <div class="card" style="padding:1.5rem">
              <h2 style="font-size:1.25rem;font-weight:800;margin-bottom:1.5rem">Resumen del pedido</h2>
              <div style="display:flex;flex-direction:column;gap:.75rem;margin-bottom:1.5rem">
                ${items.map(i => `
                  <div style="display:flex;justify-content:space-between;font-size:.875rem">
                    <span>${i.nombre} x${i.cantidad}</span>
                    <span style="font-weight:600">$${(i.precio * i.cantidad).toLocaleString('es-AR')}</span>
                  </div>
                `).join('')}
              </div>
              <hr style="border:none;border-top:1px solid var(--color-border);margin-bottom:1rem" />
              <div style="display:flex;justify-content:space-between;font-size:1.25rem;font-weight:900;margin-bottom:1.5rem">
                <span>TOTAL</span>
                <span style="color:var(--color-primary)">$${total.toLocaleString('es-AR')}</span>
              </div>
              <a href="/tienda/checkout" data-link class="btn btn-primary" style="width:100%;justify-content:center;font-size:1rem;padding:1rem">FINALIZAR COMPRA</a>
              <a href="/tienda" data-link class="btn btn-outline" style="width:100%;justify-content:center;margin-top:.75rem">SEGUIR COMPRANDO</a>
            </div>
          </div>
        </div>
      </div>
    `;

    this._bindEvents();
  }

  _itemHTML(item, idx) {
    return `
      <div class="card" style="display:flex;gap:1rem;padding:1rem;margin-bottom:1rem;align-items:center" data-idx="${idx}">
        <div style="width:80px;height:80px;border-radius:8px;overflow:hidden;background:var(--color-bg-secondary);flex-shrink:0">
          ${item.imagen ? `<img src="${resolveFoto(item.imagen)}" style="width:100%;height:100%;object-fit:cover" />` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:2rem">📦</div>`}
        </div>
        <div style="flex:1">
          <h3 style="font-weight:700;margin-bottom:.25rem">${item.nombre}</h3>
          <p style="color:var(--color-primary);font-weight:700">$${Number(item.precio).toLocaleString('es-AR')}</p>
        </div>
        <div style="display:flex;align-items:center;gap:.5rem">
          <button class="qty-btn" data-action="minus" data-idx="${idx}" style="width:32px;height:32px;border-radius:6px;border:2px solid var(--color-border);background:transparent;cursor:pointer;font-size:1rem">−</button>
          <span style="font-weight:700;min-width:24px;text-align:center">${item.cantidad}</span>
          <button class="qty-btn" data-action="plus" data-idx="${idx}" style="width:32px;height:32px;border-radius:6px;border:2px solid var(--color-border);background:transparent;cursor:pointer;font-size:1rem">+</button>
        </div>
        <p style="font-weight:900;min-width:100px;text-align:right">$${(item.precio * item.cantidad).toLocaleString('es-AR')}</p>
        <button class="btn-remove" data-idx="${idx}" style="background:transparent;border:none;cursor:pointer;font-size:1.25rem;color:var(--color-danger)">✕</button>
      </div>
    `;
  }

  _bindEvents() {
    this.el.querySelectorAll('.qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.idx);
        const items = [...(cartStore.get('items') || [])];
        if (btn.dataset.action === 'plus') items[idx].cantidad++;
        else if (items[idx].cantidad > 1) items[idx].cantidad--;
        else { items.splice(idx, 1); }
        cartStore.set('items', items);
        this.render();
      });
    });
    this.el.querySelectorAll('.btn-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        const items = [...(cartStore.get('items') || [])];
        items.splice(Number(btn.dataset.idx), 1);
        cartStore.set('items', items);
        showToast('Producto eliminado del carrito', 'info');
        this.render();
      });
    });
  }
}