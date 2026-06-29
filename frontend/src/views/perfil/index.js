// views/perfil/index.js
import { api, resolveFoto } from '../../services/api.service.js';
import { authStore } from '../../core/store.js';
import { showToast } from '../../components/gc-toast.js';
import { bus } from '../../core/events.js';

export default class PerfilView {
  constructor(el) {
    this.el = el;
    this._tab = 'datos';
    this._tiendaActiva = true;
    bus.on('tienda:changed', e => { this._tiendaActiva = e.detail.activa; this._render(); });
  }

  async render() {
    this.el.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    const [perfil, tiendaData] = await Promise.all([
      api.get('/usuarios/perfil').catch(() => null),
      api.get('/tienda/estado').catch(() => ({ activa: true }))
    ]);
    this._perfil = perfil;
    this._tiendaActiva = tiendaData?.activa !== false;

    // Check tour
    const user = authStore.get('user');
    const rol = user?.roles?.[0] || 'CLIENTE';
    const tourData = await api.get(`/usuarios/tour/status?rol=${rol}`).catch(() => null);
    if (tourData && !tourData.completado && !tourData.no_volver_mostrar) {
      this._showTour(rol);
    }
    this._render();
  }

  _render() {
    const user = authStore.get('user');
    if (!user) { window.router.navigate('/login'); return; }

    const roles = user.roles || [];
    const isCliente = roles.includes('CLIENTE');
    const isStaff = roles.includes('STAFF');
    const isAdmin = roles.includes('ADMINISTRADOR');

    // ✅ PESTAÑAS: Incluye "Mis Horarios" para STAFF y ADMIN
    const tabs = [
      { id: 'datos', label: '👤 Mis Datos' },
      { id: 'password', label: '🔐 Contraseña' },
      { id: 'asistencias', label: '✅ Mis Asistencias' },
      ...(isStaff || isAdmin ? [{ id: 'horarios', label: '⏰ Mis Horarios' }] : []),
      ...(isCliente ? [{ id: 'actividades', label: '🏃 Mis Actividades' }] : []),
      ...(this._tiendaActiva ? [{ id: 'compras', label: '🛒 Mis Compras' }] : [])
    ];

    this.el.innerHTML = `
      <div class="perfil-layout">
        <!-- HEADER CON AVATAR, NOMBRE, ROLES Y CARRITO -->
        <div style="display:flex;align-items:center;gap:1.5rem;margin-bottom:2rem;padding:1.5rem;background:var(--color-bg-card);border-radius:16px;box-shadow:var(--shadow);flex-wrap:wrap">
          <div style="position:relative;flex-shrink:0">
            ${user.foto
			  ? `<img src="${resolveFoto(user.foto)}" style="width:80px;height:80px;border-radius:50%;object-fit:cover;border:3px solid var(--color-primary)" />`
			  : `<div style="...">${(user.nombre || 'U')[0]}</div>`
			}
          </div>
          <div style="flex:1;min-width:200px">
            <h1 style="font-size:1.5rem;font-weight:800">${user.nombre} ${user.apellido || ''}</h1>
            <div style="display:flex;gap:.5rem;margin-top:.5rem;flex-wrap:wrap">
              ${roles.map(r => `<span class="badge badge-primary">${r}</span>`).join('')}
            </div>
          </div>
          <div style="display:flex;gap:.75rem;flex-wrap:wrap">
            ${this._tiendaActiva ? `<a href="/tienda/carrito" data-link class="btn btn-outline">🛒 Carrito</a>` : ''}
          </div>
        </div>

        <!-- TABS -->
        <div class="perfil-tabs">
          ${tabs.map(t => `<button class="perfil-tab ${this._tab === t.id ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`).join('')}
        </div>
        <div id="perfil-content"></div>
      </div>
    `;

    this.el.querySelectorAll('.perfil-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        this._tab = btn.dataset.tab;
        this.el.querySelectorAll('.perfil-tab').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this._renderTab();
      });
    });

    this._renderTab();
  }

  async _renderTab() {
    const content = this.el.querySelector('#perfil-content');
    if (!content) return;
    if (this._tab === 'datos') this._renderDatos(content);
    else if (this._tab === 'password') this._renderPassword(content);
    else if (this._tab === 'asistencias') await this._renderAsistencias(content);
    else if (this._tab === 'horarios') await this._renderHorarios(content);
    else if (this._tab === 'actividades') await this._renderActividades(content);
    else if (this._tab === 'compras') await this._renderCompras(content);
  }

  _renderDatos(content) {
    const p = this._perfil || {};
    content.innerHTML = `
      <div class="card" style="padding:2rem;max-width:600px;margin:0 auto">
        <h2 style="font-size:1.25rem;font-weight:800;margin-bottom:1.5rem">Datos Personales</h2>
        <form id="form-datos">
          <div class="grid grid-2">
            <div class="form-group">
              <label>Nombre</label>
              <input class="form-control" value="${p.nombre || ''}" disabled style="opacity:.6"/>
            </div>
            <div class="form-group">
              <label>Apellido</label>
              <input class="form-control" value="${p.apellido || ''}" disabled style="opacity:.6"/>
            </div>
            <div class="form-group">
              <label>CUIT/DNI</label>
              <input class="form-control" value="${p.cuit_dni || ''}" disabled style="opacity:.6"/>
            </div>
            <div class="form-group">
              <label>Género</label>
              <input class="form-control" value="${p.genero || ''}" disabled style="opacity:.6"/>
            </div>
            <div class="form-group">
              <label>Usuario (login)</label>
              <input type="text" name="login" class="form-control" value="${p.login || ''}" />
            </div>
            <div class="form-group">
              <label>Email</label>
              <input type="email" name="email" class="form-control" value="${p.email || ''}" />
            </div>
            <div class="form-group">
              <label>Teléfono</label>
              <input type="tel" name="telefono" class="form-control" value="${p.telefono || ''}" />
            </div>
            <div class="form-group">
              <label>Domicilio</label>
              <input type="text" name="domicilio" class="form-control" value="${p.domicilio || ''}" />
            </div>
            <div class="form-group" style="grid-column:1/-1">
              <label>Foto de perfil</label>
              <input type="file" name="foto" class="form-control" accept=".jpg,.jpeg,.png" />
              ${p.foto ? `<p style="font-size:.75rem;color:var(--color-text-muted);margin-top:.25rem">Foto actual: ${p.foto}</p>` : ''}
            </div>
          </div>
          <div style="display:flex;gap:1rem;flex-wrap:wrap">
            <button type="submit" class="btn btn-primary">GUARDAR CAMBIOS</button>
            <button type="button" id="btn-baja" class="btn btn-danger">DAR DE BAJA MI CUENTA</button>
          </div>
        </form>
      </div>
    `;

    content.querySelector('#form-datos').addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const fileInput = fd.get('foto');
      if (!fileInput || fileInput.size === 0) fd.delete('foto');
      try {
        await api.request('PUT', `/usuarios/${this._perfil.id_usuario}`, fd, true);
        showToast('Datos actualizados ✅', 'success');
        const nuevoPerfil = await api.get('/usuarios/perfil');
        this._perfil = nuevoPerfil;
        const userActualizado = {
          ...authStore.get('user'),
          nombre: nuevoPerfil.nombre,
          apellido: nuevoPerfil.apellido,
          login: nuevoPerfil.login,
          email: nuevoPerfil.email,
          telefono: nuevoPerfil.telefono,
          domicilio: nuevoPerfil.domicilio,
          foto: nuevoPerfil.foto
        };
        authStore.set('user', userActualizado);
        localStorage.setItem('gc_user', JSON.stringify(userActualizado));
        bus.emit('auth:login', { user: userActualizado });
        this._renderDatos(content);
      } catch (err) { showToast(err.message, 'error'); }
    });

    content.querySelector('#btn-baja')?.addEventListener('click', async () => {
      if (!confirm('¿Estás seguro que querés dar de baja tu cuenta? Esta acción no se puede deshacer.')) return;
      try {
        await api.delete(`/usuarios/${this._perfil.id_usuario}`);
        const { authService } = await import('../../services/auth.service.js');
        authService.logout();
        window.router.navigate('/');
        showToast('Cuenta dada de baja.', 'info');
      } catch (err) { showToast(err.message, 'error'); }
    });
  }

  _renderPassword(content) {
    content.innerHTML = `
      <div class="card" style="padding:2rem;max-width:400px;margin:0 auto">
        <h2 style="font-size:1.25rem;font-weight:800;margin-bottom:1.5rem">Cambiar Contraseña</h2>
        <form id="form-pass">
          <div class="form-group"><label>Contraseña actual</label><input type="password" name="currentPassword" class="form-control" required /></div>
          <div class="form-group"><label>Nueva contraseña</label><input type="password" name="newPassword" class="form-control" required /></div>
          <div class="form-group"><label>Confirmar nueva</label><input type="password" name="confirm" class="form-control" required /></div>
          <div id="pass-error" style="color:var(--color-danger);font-size:.875rem;margin-bottom:1rem;display:none"></div>
          <button type="submit" class="btn btn-primary">CAMBIAR</button>
        </form>
      </div>
    `;

    content.querySelector('#form-pass').addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const errEl = content.querySelector('#pass-error');
      if (fd.get('newPassword') !== fd.get('confirm')) {
        errEl.textContent = 'Las contraseñas no coinciden'; errEl.style.display = 'block'; return;
      }
      try {
        await api.put(`/usuarios/${this._perfil.id_usuario}/password`, { currentPassword: fd.get('currentPassword'), newPassword: fd.get('newPassword') });
        showToast('Contraseña cambiada ✅', 'success');
        e.target.reset();
      } catch (err) { errEl.textContent = err.message; errEl.style.display = 'block'; }
    });
  }

  // ✅ ASISTENCIAS: Formulario para TODOS los roles + listado
  async _renderAsistencias(content) {
    content.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    let asistencias = [];
    try { asistencias = await api.get('/asistencias/mis-asistencias') || []; } catch {}

    content.innerHTML = `
      <div class="card" style="padding:2rem;max-width:900px;margin:0 auto">
        <h2 style="font-size:1.25rem;font-weight:800;margin-bottom:1.5rem">Marcar Asistencia</h2>
        <form id="asistencia-form" style="margin-bottom:2rem">
          <div class="grid grid-2">
            <div class="form-group">
              <label>CUIT/DNI</label>
              <input type="text" name="cuit_dni" class="form-control" placeholder="Ingresá tu CUIT o DNI" required />
            </div>
            <div class="form-group">
              <label>Contraseña</label>
              <input type="password" name="password" class="form-control" placeholder="Tu contraseña" required />
            </div>
          </div>
          <div id="asist-error" style="color:var(--color-danger);font-size:.875rem;margin-bottom:1rem;display:none"></div>
          <button type="submit" class="btn btn-primary">MARCAR ASISTENCIA</button>
        </form>

        <h2 style="font-size:1.1rem;font-weight:800;margin-bottom:1rem">Últimas asistencias (30 días)</h2>
        ${asistencias.length ? `
          <div style="overflow-x:auto">
            <table style="width:100%;border-collapse:collapse;font-size:.875rem">
              <thead><tr style="background:var(--color-bg-secondary)">
                <th style="padding:.75rem;text-align:left">Fecha</th>
                <th style="padding:.75rem;text-align:left">Entrada</th>
                <th style="padding:.75rem;text-align:left">Salida</th>
                <th style="padding:.75rem;text-align:left">Estado</th>
                <th style="padding:.75rem;text-align:left">Horas</th>
                <th style="padding:.75rem;text-align:left">Observación</th>
              </tr></thead>
              <tbody>
                ${asistencias.map(a => `
                  <tr style="border-bottom:1px solid var(--color-border)">
                    <td style="padding:.75rem">${new Date(a.fecha_solicitud).toLocaleDateString('es-AR')}</td>
                    <td style="padding:.75rem">${a.hora_entrada ? new Date(a.hora_entrada).toLocaleTimeString('es-AR') : '—'}</td>
                    <td style="padding:.75rem">${a.hora_salida ? new Date(a.hora_salida).toLocaleTimeString('es-AR') : '—'}</td>
                    <td style="padding:.75rem"><span class="badge ${a.estado === 'ADMITIDA' ? 'badge-success' : a.estado === 'DENEGADA' ? 'badge-danger' : 'badge-warning'}">${a.estado}</span></td>
                    <td style="padding:.75rem">${a.horas ? Number(a.horas).toFixed(2) + 'h' : '—'}</td>
                    <td style="padding:.75rem;color:var(--color-text-muted)">${a.observacion || '—'}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : '<p style="color:var(--color-text-muted);text-align:center;padding:2rem">Sin asistencias en los últimos 30 días.</p>'}
      </div>
    `;

    content.querySelector('#asistencia-form').addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const errEl = content.querySelector('#asist-error');
      errEl.style.display = 'none';
      try {
        await api.post('/asistencias/entrada', { cuit_dni: fd.get('cuit_dni'), password: fd.get('password') });
        showToast('Solicitud de asistencia enviada. Aguardá aprobación ✅', 'success');
        e.target.reset();
        this._renderAsistencias(content);
      } catch (err) {
        errEl.textContent = err.message;
        errEl.style.display = 'block';
      }
    });
  }

  // ✅ HORARIOS: Solo STAFF y ADMIN - Registrar salida + listado
  async _renderHorarios(content) {
    content.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    let asistencias = [];
    try { asistencias = await api.get('/asistencias/mis-asistencias') || []; } catch {}

    content.innerHTML = `
      <div class="card" style="padding:2rem;max-width:900px;margin:0 auto">
        <h2 style="font-size:1.25rem;font-weight:800;margin-bottom:1.5rem">Registrar Salida</h2>
        <form id="salida-form" style="margin-bottom:2rem">
          <div class="grid grid-2">
            <div class="form-group">
              <label>CUIT/DNI</label>
              <input type="text" name="cuit_dni" class="form-control" placeholder="Ingresá tu CUIT o DNI" required />
            </div>
            <div class="form-group">
              <label>Contraseña</label>
              <input type="password" name="password" class="form-control" placeholder="Tu contraseña" required />
            </div>
          </div>
          <div id="salida-error" style="color:var(--color-danger);font-size:.875rem;margin-bottom:1rem;display:none"></div>
          <button type="submit" class="btn btn-primary">REGISTRAR SALIDA</button>
        </form>

        <h2 style="font-size:1.1rem;font-weight:800;margin-bottom:1rem">Mis Horarios</h2>
        ${asistencias.filter(a => a.hora_salida).length ? `
          <div style="overflow-x:auto">
            <table style="width:100%;border-collapse:collapse;font-size:.875rem">
              <thead><tr style="background:var(--color-bg-secondary)">
                <th style="padding:.75rem;text-align:left">Fecha</th>
                <th style="padding:.75rem;text-align:left">Entrada</th>
                <th style="padding:.75rem;text-align:left">Salida</th>
                <th style="padding:.75rem;text-align:left">Horas</th>
                <th style="padding:.75rem;text-align:left">Estado Salida</th>
              </tr></thead>
              <tbody>
                ${asistencias.filter(a => a.hora_salida).map(a => `
                  <tr style="border-bottom:1px solid var(--color-border)">
                    <td style="padding:.75rem">${new Date(a.fecha_solicitud).toLocaleDateString('es-AR')}</td>
                    <td style="padding:.75rem">${a.hora_entrada ? new Date(a.hora_entrada).toLocaleTimeString('es-AR') : '—'}</td>
                    <td style="padding:.75rem">${new Date(a.hora_salida).toLocaleTimeString('es-AR')}</td>
                    <td style="padding:.75rem">${a.horas ? Number(a.horas).toFixed(2) + 'h' : '—'}</td>
                    <td style="padding:.75rem"><span class="badge ${a.estado_salida === 'REGISTRADA' ? 'badge-success' : a.estado_salida === 'RECHAZADA' ? 'badge-danger' : 'badge-warning'}">${a.estado_salida || 'PENDIENTE'}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : '<p style="color:var(--color-text-muted);text-align:center;padding:2rem">Sin horarios registrados.</p>'}
      </div>
    `;

    content.querySelector('#salida-form').addEventListener('submit', async e => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const errEl = content.querySelector('#salida-error');
      errEl.style.display = 'none';
      try {
        await api.post('/asistencias/salida', { cuit_dni: fd.get('cuit_dni'), password: fd.get('password') });
        showToast('Solicitud de salida enviada ✅', 'success');
        e.target.reset();
        this._renderHorarios(content);
      } catch (err) {
        errEl.textContent = err.message;
        errEl.style.display = 'block';
      }
    });
  }

  async _renderActividades(content) {
    content.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    let actividades = [];
    try { actividades = await api.get('/usuarios/perfil/actividades') || []; } catch {}

    content.innerHTML = `
      <div style="max-width:900px;margin:0 auto">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem">
          <h2 style="font-size:1.25rem;font-weight:800">Mis Actividades</h2>
          <a href="/actividades" data-link class="btn btn-outline" style="padding:.5rem 1rem;font-size:.8rem">+ INSCRIBIRSE</a>
        </div>
        ${actividades.length ? `
          <div class="grid grid-2">
            ${actividades.map(a => `
              <div class="card" style="padding:1.5rem">
                <h3 style="font-weight:700;font-size:1rem;margin-bottom:.5rem">${a.nombre_actividad}</h3>
                <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1rem">
                  <span class="badge ${a.pago_mensual === 'SI' && a.fecha_vencimiento && new Date(a.fecha_vencimiento) >= new Date() ? 'badge-success' : 'badge-danger'}">
                    ${a.pago_mensual === 'SI' && a.fecha_vencimiento && new Date(a.fecha_vencimiento) >= new Date() ? '✓ Pago vigente' : '⚠️ Pago vencido'}
                  </span>
                  <span class="badge ${a.aptitud_fisica === 'APTO' ? 'badge-success' : 'badge-danger'}">${a.aptitud_fisica}</span>
                </div>
                ${a.fecha_vencimiento ? `<p style="font-size:.8rem;color:var(--color-text-muted)">Vence: ${new Date(a.fecha_vencimiento).toLocaleDateString('es-AR')}</p>` : ''}
                <div style="margin-top:1rem;display:flex;gap:.5rem;flex-wrap:wrap">
                  <button class="btn btn-primary" style="padding:.5rem 1rem;font-size:.8rem" data-action="pagar" data-id="${a.id_actividad}" data-precio="${a.precio_mensual}" data-nombre="${a.nombre_actividad}">PAGAR MENSUALIDAD</button>
                </div>
              </div>
            `).join('')}
          </div>
        ` : '<div class="card" style="padding:3rem;text-align:center"><p style="color:var(--color-text-muted);margin-bottom:1rem">No estás inscripto en ninguna actividad aún.</p><a href="/actividades" data-link class="btn btn-primary">Ver actividades disponibles →</a></div>'}
      </div>
    `;

    content.querySelectorAll('[data-action="pagar"]').forEach(btn => {
      btn.addEventListener('click', () => this._pagarActividad(btn.dataset.id, btn.dataset.precio, btn.dataset.nombre));
    });
  }

  async _pagarActividad(id_actividad, precio, nombre) {
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center;padding:1rem';
    modal.innerHTML = `
      <div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;min-width:380px;max-width:95vw">
        <h2 style="font-weight:800;margin-bottom:1rem">${nombre} — Mensualidad</h2>
        <p style="font-size:1.5rem;font-weight:900;color:var(--color-accent-light);margin-bottom:1.5rem">$${Number(precio).toLocaleString('es-AR')}</p>
        <div style="display:flex;flex-direction:column;gap:.75rem;margin-bottom:1.5rem">
          <label style="display:flex;align-items:center;gap:.75rem;padding:1rem;border:2px solid var(--color-border);border-radius:8px;cursor:pointer">
            <input type="radio" name="metodo" value="efectivo" checked /> 💵 Efectivo
          </label>
          <label style="display:flex;align-items:center;gap:.75rem;padding:1rem;border:2px solid var(--color-border);border-radius:8px;cursor:pointer">
            <input type="radio" name="metodo" value="transferencia" /> 🏦 Transferencia
          </label>
          <label style="display:flex;align-items:center;gap:.75rem;padding:1rem;border:2px solid var(--color-primary);border-radius:8px;cursor:pointer">
            <input type="radio" name="metodo" value="mercadopago" /> 💳 Mercado Pago
          </label>
        </div>
        <div id="pago-error" style="color:var(--color-danger);font-size:.875rem;margin-bottom:1rem;display:none"></div>
        <div style="display:flex;gap:1rem">
          <button id="confirmar-pago" class="btn btn-primary" style="flex:1">CONFIRMAR PAGO</button>
          <button id="cancelar-pago" class="btn btn-outline" style="flex:1">CANCELAR</button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#cancelar-pago').addEventListener('click', () => modal.remove());
    modal.querySelector('#confirmar-pago').addEventListener('click', async () => {
      const metodo = modal.querySelector('input[name=metodo]:checked').value;
      const errEl = modal.querySelector('#pago-error');
      try {
        if (metodo === 'mercadopago') {
          const data = await api.post('/pagos/preferencia-actividad', { id_actividad });
          window.open(data.sandbox_init_point || data.init_point, '_blank');
          modal.remove();
          showToast('Redirigiendo a Mercado Pago...', 'info');
        } else {
          await api.post('/usuarios/perfil/pagar-mensualidad', { id_actividad });
          showToast('¡Mensualidad registrada! ✅', 'success');
          modal.remove();
          await this._renderActividades(this.el.querySelector('#perfil-content'));
        }
      } catch (err) { errEl.textContent = err.message; errEl.style.display = 'block'; }
    });
  }

  async _renderCompras(content) {
    content.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    let pedidos = [];
    try { pedidos = await api.get('/pedidos/mis-pedidos') || []; } catch {}

    content.innerHTML = `
      <div style="max-width:900px;margin:0 auto">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem">
          <h2 style="font-size:1.25rem;font-weight:800">Mis Compras</h2>
          ${this._tiendaActiva ? '<a href="/tienda" data-link class="btn btn-primary" style="padding:.5rem 1rem;font-size:.8rem">IR A LA TIENDA</a>' : ''}
        </div>
        ${pedidos.length ? pedidos.map(p => `
          <div class="card" style="padding:1.25rem;margin-bottom:1rem">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:.5rem">
              <div>
                <p style="font-weight:700">Pedido #${p.id_pedido}</p>
                <p style="font-size:.8rem;color:var(--color-text-muted)">${new Date(p.fecha_pedido).toLocaleDateString('es-AR')}</p>
                <p style="font-size:.875rem;margin-top:.25rem">${p.detalle || ''}</p>
              </div>
              <div style="text-align:right">
                <p style="font-weight:900;font-size:1.1rem">$${Number(p.total).toLocaleString('es-AR')}</p>
                <span class="badge ${p.estado === 'Entregado' ? 'badge-success' : p.estado === 'Rechazado' ? 'badge-danger' : 'badge-warning'}">${p.estado}</span>
              </div>
            </div>
          </div>
        `).join('') : '<div class="card" style="padding:3rem;text-align:center"><p style="color:var(--color-text-muted)">No tenés compras realizadas.</p></div>'}
      </div>
    `;
  }

  _showTour(rol) {
    const steps = {
      CLIENTE: [
        { icon: '👋', title: '¡Bienvenido/a a GymControl!', text: 'Te guiaremos por las funciones principales de tu cuenta.' },
        { icon: '🏃', title: 'Actividades', text: 'Explorá las actividades y pagá la mensualidad desde Mis Actividades.' },
        { icon: '✅', title: 'Asistencias', text: 'Marcá tu asistencia ingresando tu CUIT/DNI en el acceso del gimnasio.' },
        { icon: '🛒', title: 'Tienda', text: 'Comprá suplementos y accesorios directamente desde la tienda.' },
        { icon: '💪', title: 'Asistente IA', text: 'Consultá al chatbot fitness (💪 abajo a la derecha) para rutinas y recomendaciones.' }
      ],
      STAFF: [
        { icon: '👋', title: '¡Bienvenido/a al Staff!', text: 'Tenés acceso a funciones especiales como staff del gimnasio.' },
        { icon: '⏰', title: 'Mis Horarios', text: 'Podés registrar tu entrada y solicitar salida desde la sección Mis Horarios.' },
        { icon: '💪', title: 'Asistente IA', text: '¡No olvides consultar al asistente fitness!' }
      ],
      ADMINISTRADOR: [
        { icon: '👋', title: '¡Bienvenido/a, Admin!', text: 'Tenés acceso completo al panel de administración.' },
        { icon: '📊', title: 'Panel Admin', text: 'Desde el panel admin podés ver estadísticas, gestionar usuarios, actividades, tienda y más.' },
        { icon: '💪', title: 'Asistente IA', text: 'El chatbot fitness está disponible para todos.' }
      ]
    };
    const tourSteps = steps[rol] || steps.CLIENTE;
    let current = 0;
    let noVolver = false;

    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9998;display:flex;align-items:center;justify-content:center';
    const card = document.createElement('div');
    card.style.cssText = 'background:var(--color-bg-card);border-radius:16px;padding:2rem;max-width:460px;width:90%;border-top:4px solid var(--color-primary);position:relative';
    overlay.appendChild(card);
    document.body.appendChild(overlay);

    const renderStep = () => {
      const step = tourSteps[current];
      card.innerHTML = `
        <div style="font-size:2.5rem;margin-bottom:1rem">${step.icon}</div>
        <p style="font-size:.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:var(--color-accent-light);margin-bottom:.5rem">Paso ${current + 1} de ${tourSteps.length}</p>
        <h3 style="font-size:1.25rem;font-weight:800;margin-bottom:.75rem">${step.title}</h3>
        <p style="color:var(--color-text-muted);line-height:1.6;margin-bottom:1.5rem">${step.text}</p>
        <label style="display:flex;align-items:center;gap:.75rem;margin-bottom:1rem;cursor:pointer;font-size:.875rem">
          <input type="checkbox" id="no-volver" ${noVolver ? 'checked' : ''}/>
          <span>No volver a mostrar este tour</span>
        </label>
        <div style="display:flex;justify-content:space-between;align-items:center">
          ${current > 0 ? '<button id="tour-prev" class="btn btn-outline" style="padding:.5rem 1rem">← Anterior</button>' : '<div></div>'}
          <div style="display:flex;gap:.75rem">
            <button id="tour-skip" class="btn btn-outline" style="padding:.5rem 1rem">OMITIR</button>
            <button id="tour-next" class="btn btn-primary" style="padding:.5rem 1.5rem">${current === tourSteps.length - 1 ? 'Comenzar ✓' : 'Siguiente →'}</button>
          </div>
        </div>
      `;
      card.querySelector('#no-volver').addEventListener('change', e => noVolver = e.target.checked);
      card.querySelector('#tour-next').addEventListener('click', async () => {
        if (current < tourSteps.length - 1) { current++; renderStep(); }
        else {
          await api.post('/usuarios/tour/status', { rol, completado: 1, no_volver_mostrar: noVolver ? 1 : 0, version: 1 });
          overlay.remove();
        }
      });
      card.querySelector('#tour-prev')?.addEventListener('click', () => { if (current > 0) { current--; renderStep(); } });
      card.querySelector('#tour-skip').addEventListener('click', async () => {
        await api.post('/usuarios/tour/status', { rol, completado: 1, no_volver_mostrar: noVolver ? 1 : 0, version: 1 });
        overlay.remove();
      });
    };
    renderStep();
  }
}