// views/admin/index.js
import { api } from '../../services/api.service.js';

export default class AdminView {
  constructor(el) { this.el = el; }

  async render() {
    this.el.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    let stats = {};
    try { stats = await api.get('/admin/dashboard') || {}; } catch {}

    this.el.innerHTML = `
      <div class="admin-layout">
        ${this._sidebar()}
        <div class="admin-content">
          <h1 style="font-size:1.75rem;font-weight:900;margin-bottom:2rem">Dashboard</h1>
          <div class="grid grid-4" style="margin-bottom:2rem">
            ${[
              { label: 'Usuarios Totales', value: stats.totalUsuarios || 0, icon: '👥', color: 'var(--color-info)' },
              { label: 'Pendientes Aprobación', value: stats.pendientes || 0, icon: '⏳', color: 'var(--color-warning)' },
              { label: 'Asistencias Hoy', value: stats.asistenciasHoy || 0, icon: '✅', color: 'var(--color-success)' },
              { label: 'Pedidos del Mes', value: stats.pedidosMes || 0, icon: '🛒', color: 'var(--color-primary)' },
            ].map(s => `
              <div class="card" style="padding:1.5rem">
                <div style="font-size:2rem;margin-bottom:.5rem">${s.icon}</div>
                <p style="font-size:2rem;font-weight:900;color:${s.color}">${s.value}</p>
                <p style="font-size:.8rem;color:var(--color-text-muted);font-weight:600;text-transform:uppercase;letter-spacing:.05em">${s.label}</p>
              </div>
            `).join('')}
          </div>
          <div class="grid grid-2">
            <div class="card" style="padding:1.5rem">
              <h2 style="font-size:1rem;font-weight:800;margin-bottom:1rem">Últimas Asistencias Pendientes</h2>
              <a href="/admin/asistencias" data-link class="btn btn-primary" style="padding:.5rem 1rem;font-size:.8rem">VER TODAS</a>
            </div>
            <div class="card" style="padding:1.5rem">
              <h2 style="font-size:1rem;font-weight:800;margin-bottom:1rem">Nuevos Usuarios</h2>
              <a href="/admin/usuarios" data-link class="btn btn-primary" style="padding:.5rem 1rem;font-size:.8rem">VER TODOS</a>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  _sidebar() {
    const paths = ['/admin','/admin/usuarios','/admin/actividades','/admin/staff','/admin/asistencias','/admin/tienda','/admin/pedidos','/admin/config'];
    const labels = ['📊 Dashboard','👥 Usuarios','🏃 Actividades','👨‍🏫 Staff','✅ Asistencias','🛒 Tienda','📦 Pedidos','⚙️ Config'];
    return `
        <aside class="admin-sidebar">
            <h3>Panel Admin</h3>
            ${paths.map((p, i) => `<a href="${p}" data-link class="admin-nav-link ${window.location.pathname === p ? 'active' : ''}">${labels[i]}</a>`).join('')}
        </aside>
    `;
  }
}