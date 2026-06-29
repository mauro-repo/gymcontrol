// views/admin/pedidos.js
import { api } from '../../services/api.service.js';
import { showToast } from '../../components/gc-toast.js';

export default class AdminPedidosView {
  constructor(el) { this.el = el; }

  async render() {
    this.el.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    await this._load();
  }

  async _load() {
    let pedidos = [];
    try { pedidos = await api.get('/admin/pedidos') || []; } catch {}
    this.el.innerHTML = `
      <div class="admin-layout">
        ${this._sidebar()}
        <div class="admin-content">
          <h1 style="font-size:1.75rem;font-weight:900;margin-bottom:1.5rem">Órdenes de Compra</h1>
          ${pedidos.length ? `
            <div style="overflow-x:auto">
              <table style="width:100%;border-collapse:collapse;font-size:.875rem">
                <thead><tr style="background:var(--color-bg-secondary)">
                  <th style="padding:.75rem;text-align:left">#</th>
                  <th style="padding:.75rem;text-align:left">Comprador</th>
                  <th style="padding:.75rem;text-align:left">Productos</th>
                  <th style="padding:.75rem;text-align:left">Total</th>
                  <th style="padding:.75rem;text-align:left">Método</th>
                  <th style="padding:.75rem;text-align:left">Estado</th>
                  <th style="padding:.75rem;text-align:left">Fecha</th>
                  <th style="padding:.75rem;text-align:left">Acciones</th>
                </tr></thead>
                <tbody>
                  ${pedidos.map(p => `
                    <tr style="border-bottom:1px solid var(--color-border)">
                      <td style="padding:.75rem;font-weight:700">#${p.id_pedido}</td>
                      <td style="padding:.75rem">
                        <div style="font-weight:600">${p.nombre_comprador || '—'}</div>
                        <div style="font-size:.75rem;color:var(--color-text-muted)">${p.email_comprador || ''}</div>
                      </td>
                      <td style="padding:.75rem;font-size:.8rem;max-width:200px">${p.detalle || '—'}</td>
                      <td style="padding:.75rem;font-weight:900">$${Number(p.total).toLocaleString('es-AR')}</td>
                      <td style="padding:.75rem">${p.metodo_pago || '—'}</td>
                      <td style="padding:.75rem">
                        <select class="form-control estado-select" style="font-size:.8rem;padding:.25rem .5rem" data-id="${p.id_pedido}">
                          ${['Pendiente','Aprobado','Rechazado','Enviado','Cancelado','Entregado'].map(e =>
                            `<option value="${e}" ${p.estado === e ? 'selected' : ''}>${e}</option>`
                          ).join('')}
                        </select>
                      </td>
                      <td style="padding:.75rem;font-size:.75rem">${new Date(p.fecha_pedido).toLocaleDateString('es-AR')}</td>
                      <td style="padding:.75rem">
                        <button class="btn" style="background:var(--color-danger);color:white;padding:.25rem .75rem;font-size:.75rem" data-action="del" data-id="${p.id_pedido}">Eliminar</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : '<div class="card" style="padding:3rem;text-align:center"><p style="color:var(--color-text-muted)">Sin órdenes de compra.</p></div>'}
        </div>
      </div>
    `;

    this.el.querySelectorAll('.estado-select').forEach(sel => {
      sel.addEventListener('change', async () => {
        try {
          await api.put(`/admin/pedidos/${sel.dataset.id}/estado`, { estado: sel.value });
          showToast('Estado actualizado ✅', 'success');
        } catch (err) { showToast(err.message, 'error'); }
      });
    });
    this.el.querySelectorAll('[data-action="del"]').forEach(btn => {
      btn.addEventListener('click', async () => {
        if (!confirm('¿Eliminar esta orden?')) return;
        try {
          await api.delete(`/admin/pedidos/${btn.dataset.id}`);
          showToast('Orden eliminada', 'info');
          this._load();
        } catch (err) { showToast(err.message, 'error'); }
      });
    });
  }

  _sidebar() {
    const paths = ['/admin','/admin/usuarios','/admin/actividades','/admin/staff','/admin/asistencias','/admin/tienda','/admin/pedidos','/admin/config'];
    const labels = ['📊 Dashboard','👥 Usuarios','🏃 Actividades','👨‍🏫 Staff','✅ Asistencias','🛒 Tienda','📦 Pedidos','⚙️ Config'];
    return `<aside class="admin-sidebar"><h3>Panel Admin</h3>${paths.map((p,i) => `<a href="${p}" data-link class="admin-nav-link ${window.location.pathname===p?'active':''}">${labels[i]}</a>`).join('')}</aside>`;
  }
}