// views/tienda/checkout.js
import { api } from '../../services/api.service.js';
import { cartStore, authStore } from '../../core/store.js';
import { showToast } from '../../components/gc-toast.js';

export default class CheckoutView {
  constructor(el) { this.el = el; }

  render() {
    const items = cartStore.get('items') || [];
    const total = cartStore.get('total') || 0;
    if (!items.length) {
      this.el.innerHTML = '<div class="container section" style="text-align:center"><h2>Tu carrito está vacío</h2><a href="/tienda" data-link class="btn btn-primary" style="margin-top:1rem">IR A LA TIENDA</a></div>';
      return;
    }
    const user = authStore.get('user');

    this.el.innerHTML = `
      <div class="container" style="padding-top:2rem;padding-bottom:4rem;max-width:700px">
        <h1 style="font-size:1.75rem;font-weight:900;margin-bottom:2rem">Finalizar Compra</h1>
        <div class="card" style="padding:1.5rem;margin-bottom:1.5rem">
          <h2 style="font-size:1rem;font-weight:700;margin-bottom:1rem">Resumen</h2>
          ${items.map(i => `
            <div style="display:flex;justify-content:space-between;padding:.5rem 0;border-bottom:1px solid var(--color-border)">
              <span>${i.nombre} x${i.cantidad}</span>
              <strong>$${(i.precio * i.cantidad).toLocaleString('es-AR')}</strong>
            </div>
          `).join('')}
          <div style="display:flex;justify-content:space-between;margin-top:1rem;font-size:1.25rem;font-weight:900">
            <span>Total</span><span>$${total.toLocaleString('es-AR')}</span>
          </div>
        </div>
        <form id="checkout-form">
          <div class="card" style="padding:1.5rem;margin-bottom:1.5rem">
            <h2 style="font-size:1rem;font-weight:700;margin-bottom:1rem">Datos del comprador</h2>
            <div class="grid grid-2">
              <div class="form-group">
                <label>Nombre completo *</label>
                <input type="text" name="nombre_comprador" class="form-control" value="${user ? user.nombre + ' ' + (user.apellido || '') : ''}" required />
              </div>
              <div class="form-group">
                <label>Email *</label>
                <input type="email" name="email_comprador" class="form-control" value="${user?.email || ''}" required />
              </div>
            </div>
          </div>
          <div class="card" style="padding:1.5rem;margin-bottom:1.5rem">
            <h2 style="font-size:1rem;font-weight:700;margin-bottom:1rem">Método de pago</h2>
            <div style="display:flex;flex-direction:column;gap:.75rem">
              <label style="display:flex;align-items:center;gap:.75rem;padding:1rem;border:2px solid var(--color-border);border-radius:8px;cursor:pointer">
                <input type="radio" name="metodo_pago" value="Efectivo" checked /> 💵 Efectivo
              </label>
              <label style="display:flex;align-items:center;gap:.75rem;padding:1rem;border:2px solid var(--color-border);border-radius:8px;cursor:pointer">
                <input type="radio" name="metodo_pago" value="Transferencia" /> 🏦 Transferencia
              </label>
              <label style="display:flex;align-items:center;gap:.75rem;padding:1rem;border:2px solid var(--color-primary);border-radius:8px;cursor:pointer">
                <input type="radio" name="metodo_pago" value="Mercado Pago" /> 💳 Mercado Pago
              </label>
            </div>
          </div>
          <div id="checkout-error" style="color:var(--color-danger);font-size:.875rem;margin-bottom:1rem;display:none"></div>
          <button type="submit" class="btn btn-primary" style="width:100%;font-size:1rem;padding:1rem">CONFIRMAR COMPRA</button>
        </form>
      </div>
    `;

    this.el.querySelector('#checkout-form').addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const nombre_comprador = fd.get('nombre_comprador');
      const email_comprador = fd.get('email_comprador');
      const metodo_pago = fd.get('metodo_pago');
      const errEl = this.el.querySelector('#checkout-error');
      errEl.style.display = 'none';
      try {
        if (metodo_pago === 'Mercado Pago') {
          // Crear preferencia en MP
          const mpItems = items.map(i => ({ id_producto: i.id, nombre: i.nombre, precio_unitario: i.precio, cantidad: i.cantidad }));
          const data = await api.post('/pagos/preferencia', { items: mpItems, nombre_comprador, email_comprador, metodo_pago });
          window.open(data.sandbox_init_point || data.init_point, '_blank');
          cartStore.set('items', []);
          cartStore.set('total', 0);
          showToast('Redirigiendo a Mercado Pago... Tu pedido quedará registrado al completar el pago.', 'info');
          window.router.navigate('/');
        } else {
          // Pago manual
          const pedidoItems = items.map(i => ({ id_producto: i.id, cantidad: i.cantidad, precio_unitario: i.precio }));
          await api.post('/pedidos', { items: pedidoItems, nombre_comprador, email_comprador, metodo_pago });
          cartStore.set('items', []);
          cartStore.set('total', 0);
          showToast('¡Compra realizada! ✅', 'success');
          window.router.navigate('/perfil');
        }
      } catch (err) { errEl.textContent = err.message; errEl.style.display = 'block'; }
    });
  }
}