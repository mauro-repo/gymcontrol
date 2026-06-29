// views/admin/actividades.js
import { api, resolveFoto } from '../../services/api.service.js';
import { showToast } from '../../components/gc-toast.js';
import { GcModal } from '../../components/gc-modal.js';

export default class AdminActividadesView {
  constructor(el) { this.el = el; }

  async render() {
    this.el.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    await this._load();
  }

  async _load() {
    let actividades = [], staff = [];
    try {
      [actividades, staff] = await Promise.all([
        api.get('/actividades'),
        api.get('/staff')
      ]);
      actividades = actividades || [];
      staff = (staff || []).filter(s => s.es_profesor);
    } catch {}

    this.el.innerHTML = `
      <div class="admin-layout">
        ${this._sidebar()}
        <div class="admin-content">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem">
            <h1 style="font-size:1.75rem;font-weight:900">Gestión de Actividades</h1>
            <button class="btn btn-primary" id="btn-nueva">+ NUEVA ACTIVIDAD</button>
          </div>

          <div class="grid grid-3" id="acts-grid">
            ${actividades.map(a => this._actCard(a)).join('')}
          </div>
        </div>
      </div>
    `;

    this.el.querySelector('#btn-nueva')?.addEventListener('click', () => this._actModal(null, staff));

    this.el.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const { action, id } = btn.dataset;
        const act = actividades.find(a => String(a.id_actividad) === String(id));

        if (action === 'edit')   return this._actModal(act, staff);
        if (action === 'vincular') return this._vincularModal(act, staff);
        if (action === 'toggle') {
          try {
            await api.put(`/actividades/${id}`, { activa: act.activa ? 0 : 1 });
            showToast(`Actividad ${act.activa ? 'desactivada' : 'activada'} ✅`, 'success');
            this._load();
          } catch (e) { showToast(e.message, 'error'); }
        }
        if (action === 'delete') {
          const ok = await GcModal.confirm(`¿Eliminar la actividad "${act.nombre_actividad}"?`, 'Eliminar actividad');
          if (!ok) return;
          try {
            await api.delete(`/actividades/${id}`);
            showToast('Actividad eliminada ✅', 'success');
            this._load();
          } catch (e) { showToast(e.message, 'error'); }
        }
      });
    });
  }

  _actCard(a) {
    return `
      <div class="card" style="overflow:hidden">
        ${a.imagen_url
          ? `<img src="${resolveFoto(a.imagen_url)}" style="width:100%;height:180px;object-fit:cover" />`
          : `<div style="width:100%;height:180px;background:linear-gradient(135deg,#1a1a1a,#333);display:flex;align-items:center;justify-content:center;font-size:3rem">💪</div>`
        }
        <div style="padding:1.25rem">
          <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:.5rem">
            <h3 style="font-weight:700;font-size:1rem">${a.nombre_actividad}</h3>
            <span class="badge ${a.activa ? 'badge-success' : 'badge-danger'}">${a.activa ? 'Activa' : 'Inactiva'}</span>
          </div>
          <p style="font-size:.8rem;color:var(--color-text-muted);margin-bottom:.75rem">${(a.descripcion || '').slice(0,60)}...</p>
          <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1rem">
            <span class="badge badge-primary">$${Number(a.precio_mensual).toLocaleString('es-AR')}/mes</span>
            ${a.dias ? `<span class="badge" style="background:var(--color-bg-secondary);color:var(--color-text)">${a.dias}</span>` : ''}
          </div>
          ${a.profesores ? `<p style="font-size:.75rem;color:var(--color-text-muted);margin-bottom:1rem">👨‍🏫 ${a.profesores}</p>` : ''}
          <div style="display:flex;gap:.5rem;flex-wrap:wrap">
            <button class="btn btn-outline" style="flex:1;padding:.375rem;font-size:.75rem" data-action="edit" data-id="${a.id_actividad}">Editar</button>
            <button class="btn btn-outline" style="flex:1;padding:.375rem;font-size:.75rem" data-action="vincular" data-id="${a.id_actividad}">Profesores</button>
            <button class="btn" style="background:${a.activa ? 'var(--color-warning)' : 'var(--color-success)'};color:white;padding:.375rem .5rem;font-size:.75rem" data-action="toggle" data-id="${a.id_actividad}">${a.activa ? 'Desact.' : 'Activar'}</button>
            <button class="btn" style="background:var(--color-danger);color:white;padding:.375rem .5rem;font-size:.75rem" data-action="delete" data-id="${a.id_actividad}">✕</button>
          </div>
        </div>
      </div>
    `;
  }

  _actModal(act, staff) {
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center;padding:1rem;overflow-y:auto';
    modal.innerHTML = `
      <div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;width:600px;max-width:95vw;margin:auto">
        <h2 style="font-weight:800;margin-bottom:1.5rem">${act ? 'Editar' : 'Nueva'} Actividad</h2>
        <form id="act-form">
          <div class="grid grid-2">
            <div class="form-group" style="grid-column:1/-1">
              <label>Nombre *</label>
              <input type="text" name="nombre_actividad" class="form-control" value="${act?.nombre_actividad || ''}" required />
            </div>
            <div class="form-group" style="grid-column:1/-1">
              <label>Descripción</label>
              <textarea name="descripcion" class="form-control" rows="3">${act?.descripcion || ''}</textarea>
            </div>
            <div class="form-group">
              <label>Días</label>
              <input type="text" name="dias" class="form-control" value="${act?.dias || ''}" placeholder="Ej: Lunes a Viernes" />
            </div>
            <div class="form-group">
              <label>Horario</label>
              <input type="text" name="horario" class="form-control" value="${act?.horario || ''}" placeholder="Ej: 08:00 - 20:00" />
            </div>
            <div class="form-group">
              <label>Duración (minutos)</label>
              <input type="number" name="duracion" class="form-control" value="${act?.duracion || ''}" />
            </div>
            <div class="form-group">
              <label>Precio Mensual ($) *</label>
              <input type="number" name="precio_mensual" class="form-control" value="${act?.precio_mensual || ''}" required />
            </div>
            <div class="form-group">
              <label>Sueldo por Hora Profesor ($)</label>
              <input type="number" name="sueldo_por_hora" class="form-control" value="${act?.sueldo_por_hora || ''}" />
            </div>
            <div class="form-group" style="grid-column:1/-1">
			  <label>Imagen</label>
			  ${act?.imagen_url ? `<img src="${resolveFoto(act.imagen_url)}" style="width:120px;height:80px;object-fit:cover;border-radius:8px;margin-bottom:.5rem;display:block" />` : ''}
			  <input type="file" name="imagen" class="form-control" accept=".jpg,.jpeg,.png" />
			  <small style="color:var(--color-text-muted);font-size:.75rem">JPG, JPEG o PNG. Máximo 2MB.${act?.imagen_url ? ' Dejá vacío para mantener la imagen actual.' : ''}</small>
			</div>
          </div>
          <div style="display:flex;gap:1rem;margin-top:1rem">
            <button type="submit" class="btn btn-primary" style="flex:1">GUARDAR</button>
            <button type="button" id="cancel-act" class="btn btn-outline" style="flex:1">CANCELAR</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#cancel-act').addEventListener('click', () => modal.remove());
    modal.querySelector('#act-form').addEventListener('submit', async e => {
	  e.preventDefault();
	  const fd = new FormData(e.target);
	  try {
		if (act) await api.put(`/actividades/${act.id_actividad}`, fd, true);
		else     await api.post('/actividades', fd, true);
		showToast('Actividad guardada ✅', 'success');
		modal.remove();
		this._load();
	  } catch (err) { showToast(err.message, 'error'); }
	});
  }

  _vincularModal(act, staff) {
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center;padding:1rem';
    const profIds = (act.profesores_ids || '').split(',').filter(Boolean);
    modal.innerHTML = `
      <div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;width:480px;max-width:95vw">
        <h2 style="font-weight:800;margin-bottom:1.5rem">Profesores — ${act.nombre_actividad}</h2>
        ${staff.length ? staff.map(s => `
          <label style="display:flex;align-items:center;gap:.75rem;padding:.75rem;border:2px solid var(--color-border);border-radius:8px;cursor:pointer;margin-bottom:.5rem">
            <input type="checkbox" name="prof" value="${s.id_usuario}" ${profIds.includes(String(s.id_usuario)) ? 'checked' : ''} />
            <span style="font-weight:600">${s.nombre} ${s.apellido}</span>
          </label>
        `).join('') : '<p style="color:var(--color-text-muted)">No hay profesores disponibles.</p>'}
        <div style="display:flex;gap:1rem;margin-top:1.5rem">
          <button id="save-prof" class="btn btn-primary" style="flex:1">GUARDAR</button>
          <button id="cancel-prof" class="btn btn-outline" style="flex:1">CANCELAR</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#cancel-prof').addEventListener('click', () => modal.remove());
    modal.querySelector('#save-prof').addEventListener('click', async () => {
      const selected = [...modal.querySelectorAll('input[name=prof]:checked')].map(i => i.value);
      const toAdd    = selected.filter(id => !profIds.includes(id));
      const toRemove = profIds.filter(id => !selected.includes(id));
      try {
        for (const id of toAdd)    await api.post(`/actividades/${act.id_actividad}/profesores`, { id_profesor: id });
        for (const id of toRemove) await api.delete(`/actividades/${act.id_actividad}/profesores/${id}`);
        showToast('Profesores actualizados ✅', 'success');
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