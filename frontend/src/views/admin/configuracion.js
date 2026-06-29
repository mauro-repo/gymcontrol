// views/admin/configuracion.js
import { api } from '../../services/api.service.js';
import { showToast } from '../../components/gc-toast.js';

export default class AdminConfiguracionView {
  constructor(el) { this.el = el; }

  async render() {
    this.el.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    let config = {};
    try { config = await api.get('/admin/configuracion') || {}; } catch {}

    this.el.innerHTML = `
      <div class="admin-layout">
        ${this._sidebar()}
        <div class="admin-content">
          <h1 style="font-size:1.75rem;font-weight:900;margin-bottom:2rem">Configuración del Sistema</h1>
          <div class="card" style="padding:2rem;max-width:600px">
            <form id="config-form" enctype="multipart/form-data">
              <div class="form-group">
                <label>Nombre del Gimnasio</label>
                <input type="text" name="nombre_gimnasio" class="form-control" value="${config.nombre_gimnasio || 'GymControl'}" />
              </div>
              <div class="form-group">
                <label>Logo Modo Claro</label>
                <div style="margin-bottom:.5rem">
                  ${config.logo_claro ? `<img src="${config.logo_claro}" style="height:60px;object-fit:contain;background:white;padding:.5rem;border-radius:8px" />` : '<p style="color:var(--color-text-muted);font-size:.875rem">Sin logo configurado</p>'}
                </div>
                <input type="file" name="logo_claro" class="form-control" accept="image/*" />
                <p style="font-size:.75rem;color:var(--color-text-muted);margin-top:.25rem">Se mostrará en modo claro</p>
              </div>
              <div class="form-group">
                <label>Logo Modo Oscuro</label>
                <div style="margin-bottom:.5rem">
                  ${config.logo_oscuro ? `<img src="${config.logo_oscuro}" style="height:60px;object-fit:contain;background:#1a1a1a;padding:.5rem;border-radius:8px" />` : '<p style="color:var(--color-text-muted);font-size:.875rem">Sin logo configurado</p>'}
                </div>
                <input type="file" name="logo_oscuro" class="form-control" accept="image/*" />
                <p style="font-size:.75rem;color:var(--color-text-muted);margin-top:.25rem">Se mostrará en modo oscuro</p>
              </div>
              <div class="form-group">
                <label style="display:flex;align-items:center;gap:.75rem;cursor:pointer">
                  <input type="checkbox" name="tienda_activa" ${config.tienda_activa === '1' ? 'checked' : ''} />
                  <span>Tienda activa</span>
                </label>
              </div>
			  <div class="form-group">
  <label>WhatsApp (solo número con código de país)</label>
  <input type="text" name="whatsapp" class="form-control" value="${config.whatsapp || ''}" placeholder="Ej: 5491112345678" />
</div>
<div class="form-group">
  <label>Teléfono</label>
  <input type="text" name="telefono_gym" class="form-control" value="${config.telefono_gym || ''}" />
</div>
<div class="form-group">
  <label>Email del Gimnasio</label>
  <input type="email" name="email_gym" class="form-control" value="${config.email_gym || ''}" />
</div>
<div class="form-group">
  <label>Domicilio</label>
  <input type="text" name="domicilio_gym" class="form-control" value="${config.domicilio_gym || ''}" />
</div>
<div class="form-group">
  <label>Instagram (URL completa)</label>
  <input type="url" name="instagram" class="form-control" value="${config.instagram || ''}" placeholder="https://instagram.com/..." />
</div>
<div class="form-group">
  <label>Facebook (URL completa)</label>
  <input type="url" name="facebook" class="form-control" value="${config.facebook || ''}" placeholder="https://facebook.com/..." />
</div>
              <button type="submit" class="btn btn-primary">GUARDAR CONFIGURACIÓN</button>
            </form>
          </div>
        </div>
      </div>
    `;

    this.el.querySelector('#config-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      if (!fd.get('tienda_activa')) fd.append('tienda_activa_off', '0');
      try {
        await api.put('/admin/configuracion', fd, true);
        showToast('Configuración guardada ✅', 'success');
        this.render();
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