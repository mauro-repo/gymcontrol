// views/admin/asistencias.js
import { api } from '../../services/api.service.js';
import { showToast } from '../../components/gc-toast.js';

export default class AdminAsistenciasView {
  constructor(el) { this.el = el; }

  async render() {
    this.el.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    await this._load();
  }

  async _load() {
    let pendientes = [];
    try { pendientes = await api.get('/asistencias/pendientes') || []; } catch {}

    this.el.innerHTML = `
      <div class="admin-layout">
        ${this._sidebar()}
        <div class="admin-content">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem">
            <h1 style="font-size:1.75rem;font-weight:900">Asistencias Pendientes <span class="badge badge-warning" style="font-size:1rem">${pendientes.length}</span></h1>
			<div style="display:flex;gap:.75rem;flex-wrap:wrap">
			  <button class="btn btn-primary" id="btn-admin-registro">+ REGISTRAR ASISTENCIA MANUALMENTE</button>
			  <button class="btn btn-outline" id="btn-admin-salida" style="border-color:var(--color-success);color:var(--color-success)">+ REGISTRAR SALIDA MANUALMENTE</button>
		  </div>
          </div>
          ${pendientes.length ? `
            <div style="overflow-x:auto">
              <table style="width:100%;border-collapse:collapse;font-size:.875rem">
                <thead><tr style="background:var(--color-bg-secondary)">
                  <th style="padding:.75rem;text-align:left">Usuario</th>
                  <th style="padding:.75rem;text-align:left">CUIT/DNI</th>
                  <th style="padding:.75rem;text-align:left">Tipo</th>
                  <th style="padding:.75rem;text-align:left">Fecha</th>
                  <th style="padding:.75rem;text-align:left">Observación</th>
                  <th style="padding:.75rem;text-align:left">Acciones</th>
                </tr></thead>
                <tbody>
                  ${pendientes.map(a => `
                    <tr style="border-bottom:1px solid var(--color-border)" data-id="${a.id_asistencia}">
                      <td style="padding:.75rem"><div style="font-weight:700">${a.nombre} ${a.apellido}</div><div style="font-size:.75rem;color:var(--color-text-muted)">@${a.login}</div></td>
                      <td style="padding:.75rem">${a.cuit_dni}</td>
                      <td style="padding:.75rem"><span class="badge ${a.estado === 'PENDIENTE' && !a.estado_salida ? 'badge-info' : 'badge-warning'}">${a.estado === 'PENDIENTE' && !a.estado_salida ? 'ENTRADA' : 'SALIDA'}</span></td>
                      <td style="padding:.75rem;font-size:.75rem">${new Date(a.fecha_solicitud).toLocaleString('es-AR')}</td>
                      <td style="padding:.75rem">
                        <input type="text" class="form-control obs-input" placeholder="Observación..." style="font-size:.8rem;padding:.375rem .75rem" data-id="${a.id_asistencia}" />
                      </td>
                      <td style="padding:.75rem">
                        <div style="display:flex;gap:.5rem">
                          ${a.estado === 'PENDIENTE' && !a.estado_salida ? `
                            <button class="btn" style="background:var(--color-success);color:white;padding:.375rem .75rem;font-size:.75rem" data-action="admitir" data-id="${a.id_asistencia}">✓ Admitir</button>
                            <button class="btn" style="background:var(--color-danger);color:white;padding:.375rem .75rem;font-size:.75rem" data-action="denegar" data-id="${a.id_asistencia}">✕ Denegar</button>
                          ` : `
                            <button class="btn" style="background:var(--color-success);color:white;padding:.375rem .75rem;font-size:.75rem" data-action="reg-salida" data-id="${a.id_asistencia}">✓ Registrar Salida</button>
                            <button class="btn" style="background:var(--color-danger);color:white;padding:.375rem .75rem;font-size:.75rem" data-action="rech-salida" data-id="${a.id_asistencia}">✕ Rechazar</button>
                          `}
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : `<div class="card" style="padding:3rem;text-align:center"><p style="color:var(--color-text-muted);font-size:1.1rem">✅ Sin asistencias pendientes</p></div>`}
        </div>
      </div>
    `;

    this.el.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const { action, id } = btn.dataset;
        const row = this.el.querySelector(`tr[data-id="${id}"]`);
        const obs = row?.querySelector('.obs-input')?.value || null;
        try {
          if (action === 'admitir') await api.put(`/asistencias/${id}/admitir`, { observacion: obs });
          else if (action === 'denegar') await api.put(`/asistencias/${id}/denegar`, { observacion: obs });
          else if (action === 'reg-salida') await api.put(`/asistencias/${id}/salida/registrar`, {});
          else if (action === 'rech-salida') await api.put(`/asistencias/${id}/salida/rechazar`, {});
          showToast('Acción realizada ✅', 'success');
          await this._load();
        } catch (err) { showToast(err.message, 'error'); }
      });
    });

    this.el.querySelector('#btn-admin-registro')?.addEventListener('click', () => this._registroManual());
	this.el.querySelector('#btn-admin-salida')?.addEventListener('click', () => this._salidaManual());
  }

  _registroManual() {
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center';
    modal.innerHTML = `
      <div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;min-width:360px">
        <h2 style="font-weight:800;margin-bottom:1.5rem">Registro Manual de Asistencia</h2>
        <div class="form-group"><label>CUIT/DNI del usuario</label><input type="text" id="manual-cuit" class="form-control" placeholder="Ingresá el CUIT o DNI" /></div>
        <div style="display:flex;gap:1rem;margin-top:1rem">
          <button id="save-manual" class="btn btn-primary" style="flex:1">REGISTRAR</button>
          <button id="cancel-manual" class="btn btn-outline" style="flex:1">CANCELAR</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#cancel-manual').addEventListener('click', () => modal.remove());
    modal.querySelector('#save-manual').addEventListener('click', async () => {
      const cuit = modal.querySelector('#manual-cuit').value;
      try {
        const r = await api.post('/asistencias/admin/registro', { cuit_dni: cuit });
        showToast(`Asistencia registrada para ${r.usuario} ✅`, 'success');
        modal.remove();
        this._load();
      } catch (err) { showToast(err.message, 'error'); }
    });
  }
  
  
  // Método:
_salidaManual() {
  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center';
  modal.innerHTML = `
    <div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;min-width:360px">
      <h2 style="font-weight:800;margin-bottom:1.5rem">Registrar Salida Manual</h2>
      <div class="form-group"><label>CUIT/DNI del usuario</label><input type="text" id="manual-cuit-salida" class="form-control" placeholder="Ingresá el CUIT o DNI" /></div>
      <div style="display:flex;gap:1rem;margin-top:1rem">
        <button id="save-salida" class="btn btn-primary" style="flex:1">REGISTRAR</button>
        <button id="cancel-salida" class="btn btn-outline" style="flex:1">CANCELAR</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.querySelector('#cancel-salida').addEventListener('click', () => modal.remove());
  modal.querySelector('#save-salida').addEventListener('click', async () => {
    const cuit = modal.querySelector('#manual-cuit-salida').value;
    try {
      const r = await api.post('/asistencias/admin/salida-manual', { cuit_dni: cuit });
      showToast(`Salida registrada para ${r.usuario} ✅`, 'success');
      modal.remove();
      this._load();
    } catch (err) { showToast(err.message, 'error'); }
  });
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