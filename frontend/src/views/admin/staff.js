// views/admin/staff.js
import { api, resolveFoto } from '../../services/api.service.js';
import { showToast } from '../../components/gc-toast.js';
import { GcModal } from '../../components/gc-modal.js';

export default class AdminStaffView {
  constructor(el) { this.el = el; }

  async render() {
    this.el.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    await this._load();
  }

  async _load() {
    let staff = [];
    try { staff = await api.get('/staff') || []; } catch {}

    this.el.innerHTML = `
      <div class="admin-layout">
        ${this._sidebar()}
        <div class="admin-content">
          <h1 style="font-size:1.75rem;font-weight:900;margin-bottom:1.5rem">Gestión de Staff</h1>
          <p style="color:var(--color-text-muted);margin-bottom:1.5rem;font-size:.875rem">
            Para agregar personal al staff, asigná el rol STAFF a un usuario desde el módulo de Usuarios.
          </p>

          ${staff.length ? `
            <div style="overflow-x:auto">
              <table style="width:100%;border-collapse:collapse;font-size:.875rem">
                <thead><tr style="background:var(--color-bg-secondary)">
                  <th style="padding:.75rem;text-align:left">Nombre</th>
                  <th style="padding:.75rem;text-align:left">Tipo</th>
                  <th style="padding:.75rem;text-align:left">Descripción</th>
                  <th style="padding:.75rem;text-align:left">Sueldo/hora</th>
                  <th style="padding:.75rem;text-align:left">Mensualidad</th>
                  <th style="padding:.75rem;text-align:left">Acciones</th>
                </tr></thead>
                <tbody>
                  ${staff.map(s => `
                    <tr style="border-bottom:1px solid var(--color-border)" data-id="${s.id_usuario}">
                      <td style="padding:.75rem">
                        <div style="display:flex;align-items:center;gap:.75rem">
                          ${s.foto
                            ? `<img src="${resolveFoto(s.foto)}" style="width:36px;height:36px;border-radius:50%;object-fit:cover" />`
                            : `<div style="width:36px;height:36px;border-radius:50%;background:var(--color-primary);color:#1a1a1a;display:flex;align-items:center;justify-content:center;font-weight:700">${(s.nombre||'?')[0]}</div>`
                          }
                          <div>
                            <div style="font-weight:700">${s.nombre} ${s.apellido}</div>
                          </div>
                        </div>
                      </td>
                      <td style="padding:.75rem">
                        ${s.es_profesor ? '<span class="badge badge-info">Profesor</span>' : ''}
                        ${s.es_personal ? '<span class="badge badge-warning">Personal</span>' : ''}
                      </td>
                      <td style="padding:.75rem;font-size:.8rem;color:var(--color-text-muted);max-width:200px">
                        ${(s.descripcion || '—').slice(0,60)}${s.descripcion?.length > 60 ? '...' : ''}
                      </td>
                      <td style="padding:.75rem">${s.sueldo_por_hora ? `$${Number(s.sueldo_por_hora).toLocaleString('es-AR')}` : '—'}</td>
                      <td style="padding:.75rem">
                        <span class="badge ${s.mensualidad_pagada === 'SI' ? 'badge-success' : 'badge-warning'}">${s.mensualidad_pagada || 'NO'}</span>
                      </td>
                      <td style="padding:.75rem">
                        <button class="btn btn-outline" style="padding:.375rem .75rem;font-size:.75rem" data-action="edit" data-id="${s.id_usuario}">Editar</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : `
            <div class="card" style="padding:3rem;text-align:center">
              <p style="color:var(--color-text-muted)">No hay personal en el staff todavía.</p>
              <a href="/admin/usuarios" data-link class="btn btn-primary" style="margin-top:1rem">Ir a Usuarios</a>
            </div>
          `}
        </div>
      </div>
    `;

    this.el.querySelectorAll('[data-action="edit"]').forEach(btn => {
      const s = staff.find(x => String(x.id_usuario) === String(btn.dataset.id));
      btn.addEventListener('click', () => this._editModal(s));
    });
  }

  _editModal(s) {
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center;padding:1rem';
    modal.innerHTML = `
      <div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;width:480px;max-width:95vw">
        <h2 style="font-weight:800;margin-bottom:1.5rem">Editar Staff — ${s.nombre} ${s.apellido}</h2>
        <form id="staff-form">
          <div class="form-group">
            <label>Descripción pública</label>
            <textarea name="descripcion" class="form-control" rows="4">${s.descripcion || ''}</textarea>
          </div>
          <div class="form-group">
            <label>Sueldo por hora ($)</label>
            <input type="number" name="sueldo_por_hora" class="form-control" value="${s.sueldo_por_hora || ''}" />
          </div>
          <div class="form-group">
            <label>Mensualidad pagada</label>
            <select name="mensualidad_pagada" class="form-control">
              <option value="NO"  ${s.mensualidad_pagada !== 'SI' ? 'selected' : ''}>NO</option>
              <option value="SI"  ${s.mensualidad_pagada === 'SI' ? 'selected' : ''}>SI</option>
            </select>
          </div>
          <div class="form-group">
            <label style="display:flex;align-items:center;gap:.75rem;cursor:pointer">
              <input type="checkbox" name="es_profesor" ${s.es_profesor ? 'checked' : ''} />
              <span>Es Profesor</span>
            </label>
          </div>
          <div class="form-group">
            <label style="display:flex;align-items:center;gap:.75rem;cursor:pointer">
              <input type="checkbox" name="es_personal" ${s.es_personal ? 'checked' : ''} />
              <span>Es Personal</span>
            </label>
          </div>
          <div style="display:flex;gap:1rem;margin-top:1rem">
            <button type="submit" class="btn btn-primary" style="flex:1">GUARDAR</button>
            <button type="button" id="cancel-staff" class="btn btn-outline" style="flex:1">CANCELAR</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#cancel-staff').addEventListener('click', () => modal.remove());
    modal.querySelector('#staff-form').addEventListener('submit', async e => {
      e.preventDefault();
      const fd   = new FormData(e.target);
      const body = {
        descripcion:       fd.get('descripcion'),
        sueldo_por_hora:   fd.get('sueldo_por_hora') || null,
        mensualidad_pagada: fd.get('mensualidad_pagada'),
        es_profesor:       fd.has('es_profesor') ? 1 : 0,
        es_personal:       fd.has('es_personal') ? 1 : 0
      };
      try {
        await api.put(`/admin/staff/${s.id_usuario}`, body);
        showToast('Staff actualizado ✅', 'success');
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