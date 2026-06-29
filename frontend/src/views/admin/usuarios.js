// frontend/src/views/admin/usuarios.js
// views/admin/usuarios.js
import { api } from '../../services/api.service.js';
import { showToast } from '../../components/gc-toast.js';

export default class AdminUsuariosView {
    constructor(el) { this.el = el; }

    async render() {
        this.el.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
        await this._load();
    }

    async _load() {
        let usuarios = [];
        let roles = [];
        try {
            usuarios = await api.get('/admin/usuarios') || [];
        } catch (err) {
            console.error('Error cargando usuarios:', err);
            showToast('Error al cargar usuarios', 'error');
        }
        try {
            roles = await api.get('/admin/roles') || [];
        } catch (err) {
            roles = [
                { id_rol: 1, nombre_rol: 'ADMINISTRADOR' },
                { id_rol: 2, nombre_rol: 'STAFF' },
                { id_rol: 3, nombre_rol: 'CLIENTE' }
            ];
        }

        this.el.innerHTML = `
            <div class="admin-layout">
                ${this._sidebar()}
                <div class="admin-content">
                    <h1 style="font-size:1.75rem;font-weight:900;margin-bottom:.5rem">Gestión de Usuarios</h1>
                    <div style="display:flex;gap:1rem;margin-bottom:1.5rem;flex-wrap:wrap">
                        <input type="text" id="search-input" placeholder="Buscar por nombre, login..." class="form-control" style="max-width:300px"/>
                        <select id="filter-estado" class="form-control" style="max-width:180px">
                            <option value="">Todos los estados</option>
                            <option value="PENDIENTE">Pendientes</option>
                            <option value="ACTIVO">Activos</option>
                            <option value="INACTIVO">Inactivos</option>
                        </select>
                    </div>
                    <div style="overflow-x:auto">
                        <table style="width:100%;border-collapse:collapse;font-size:.875rem" id="users-table">
                            <thead><tr style="background:var(--color-bg-secondary)">
                                <th style="padding:.75rem;text-align:left">Usuario</th>
                                <th style="padding:.75rem;text-align:left">CUIT/DNI</th>
                                <th style="padding:.75rem;text-align:left">Roles</th>
                                <th style="padding:.75rem;text-align:left">Estado</th>
                                <th style="padding:.75rem;text-align:left">Registro</th>
                                <th style="padding:.75rem;text-align:left">Acciones</th>
                            </tr></thead>
                            <tbody id="users-tbody">
                                ${this._renderRows(usuarios)}
                            </tbody>
                        </table>
                    </div>
                    ${usuarios.length === 0 ? '<p style="text-align:center;padding:2rem;color:var(--color-text-muted)">No se encontraron usuarios.</p>' : ''}
                </div>
            </div>
        `;

        this.el.querySelector('#search-input')?.addEventListener('input', (e) => {
            const q = e.target.value.toLowerCase();
            this.el.querySelectorAll('#users-tbody tr').forEach(tr => {
                tr.style.display = tr.textContent.toLowerCase().includes(q) ? '' : 'none';
            });
        });
        this.el.querySelector('#filter-estado')?.addEventListener('change', (e) => {
            const v = e.target.value;
            this.el.querySelectorAll('#users-tbody tr').forEach(tr => {
                tr.style.display = !v || tr.dataset.estado === v ? '' : 'none';
            });
        });

        this._bindActions(usuarios);
    }

    _renderRows(usuarios) {
        return usuarios.map(u => {
            const rolesArr = (u.roles || '').split(',').filter(Boolean);
            const esCliente = rolesArr.includes('CLIENTE');
            return `
            <tr style="border-bottom:1px solid var(--color-border)" data-estado="${u.estado}" data-id="${u.id_usuario}">
                <td style="padding:.75rem">
                    <div style="font-weight:700">${u.nombre} ${u.apellido}</div>
                    <div style="font-size:.75rem;color:var(--color-text-muted)">@${u.login}</div>
                </td>
                <td style="padding:.75rem">${u.cuit_dni}</td>
                <td style="padding:.75rem">${rolesArr.map(r => `<span class="badge badge-info" style="margin:.1rem">${r}</span>`).join('')}</td>
                <td style="padding:.75rem">
                    <span class="badge ${u.estado === 'ACTIVO' ? 'badge-success' : u.estado === 'PENDIENTE' ? 'badge-warning' : 'badge-danger'}">${u.estado}</span>
                </td>
                <td style="padding:.75rem;font-size:.75rem">${new Date(u.fecha_registro).toLocaleDateString('es-AR')}</td>
                <td style="padding:.75rem">
                    <div style="display:flex;gap:.5rem;flex-wrap:wrap">
                        ${u.estado === 'PENDIENTE' ? `<button class="btn" style="background:var(--color-success);color:white;padding:.25rem .75rem;font-size:.75rem" data-action="admitir" data-id="${u.id_usuario}">Admitir</button>` : ''}
                        ${u.estado === 'ACTIVO' ? `<button class="btn" style="background:var(--color-danger);color:white;padding:.25rem .75rem;font-size:.75rem" data-action="desactivar" data-id="${u.id_usuario}">Desactivar</button>` : ''}
                        ${u.estado === 'INACTIVO' ? `<button class="btn" style="background:var(--color-success);color:white;padding:.25rem .75rem;font-size:.75rem" data-action="activar" data-id="${u.id_usuario}">Activar</button>` : ''}
                        <button class="btn btn-outline" style="padding:.25rem .75rem;font-size:.75rem" data-action="roles" data-id="${u.id_usuario}" data-roles="${u.roles || ''}">Roles</button>
                        ${esCliente ? `
                            <button class="btn btn-outline" style="padding:.25rem .75rem;font-size:.75rem;border-color:var(--color-info);color:var(--color-info)" data-action="apto" data-id="${u.id_usuario}">Apto Físico</button>
                            <button class="btn btn-outline" style="padding:.25rem .75rem;font-size:.75rem;border-color:var(--color-success);color:var(--color-success)" data-action="actividades-inscriptas" data-id="${u.id_usuario}" data-nombre="${u.nombre} ${u.apellido}">Actividades</button>
                        ` : ''}
                        <button class="btn btn-outline" style="padding:.25rem .75rem;font-size:.75rem" data-action="asistencias" data-id="${u.id_usuario}">Asistencias</button>
                    </div>
                </td>
            </tr>
            `;
        }).join('');
    }

    _bindActions(usuarios) {
        this.el.querySelectorAll('[data-action]').forEach(btn => {
            btn.addEventListener('click', async () => {
                const { action, id } = btn.dataset;
                try {
                    if (action === 'admitir') {
                        await api.put(`/admin/usuarios/${id}/estado`, { estado: 'ACTIVO' });
                        showToast('Usuario admitido ✅', 'success');
                    } else if (action === 'desactivar') {
                        await api.put(`/admin/usuarios/${id}/estado`, { estado: 'INACTIVO' });
                        showToast('Usuario desactivado', 'info');
                    } else if (action === 'activar') {
                        await api.put(`/admin/usuarios/${id}/estado`, { estado: 'ACTIVO' });
                        showToast('Usuario activado ✅', 'success');
                    } else if (action === 'roles') {
                        this._openRolesModal(id, btn.dataset.roles);
                        return;
                    } else if (action === 'apto') {
                        this._openAptoModal(id);
                        return;
                    } else if (action === 'actividades-inscriptas') {
                        this._openActividadesModal(id, btn.dataset.nombre);
                        return;
                    } else if (action === 'asistencias') {
                        this._openAsistenciasModal(id);
                        return;
                    }
                    await this._load();
                } catch (err) { showToast(err.message, 'error'); }
            });
        });
    }

    // --- MODAL DE ROLES ---
    _openRolesModal(userId, currentRoles) {
        const currentArr = (currentRoles || '').split(',').filter(Boolean);
        const allRoles = ['ADMINISTRADOR', 'STAFF', 'CLIENTE'];
        const modal = document.createElement('div');
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center';
        modal.innerHTML = `
            <div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;min-width:360px">
                <h2 style="font-weight:800;margin-bottom:1.5rem">Asignar Roles</h2>
                ${allRoles.map(r => `
                    <label style="display:flex;align-items:center;gap:.75rem;padding:.75rem;border:2px solid var(--color-border);border-radius:8px;cursor:pointer;margin-bottom:.5rem">
                        <input type="checkbox" name="rol" value="${r}" ${currentArr.includes(r) ? 'checked' : ''}/>
                        <span style="font-weight:600">${r}</span>
                    </label>
                `).join('')}
                <div style="margin-top:.5rem">
                    <h3 style="font-size:.875rem;font-weight:700;margin-bottom:.5rem">Sub-rol Staff:</h3>
                    <label style="display:flex;align-items:center;gap:.75rem;margin-bottom:.25rem"> <input type="checkbox" id="es_profesor"/> Profesor </label>
                    <label style="display:flex;align-items:center;gap:.75rem"> <input type="checkbox" id="es_personal"/> Personal </label>
                </div>
                <div style="display:flex;gap:1rem;margin-top:1.5rem">
                    <button id="save-roles" class="btn btn-primary" style="flex:1">GUARDAR</button>
                    <button id="cancel-roles" class="btn btn-outline" style="flex:1">CANCELAR</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        modal.querySelector('#cancel-roles').addEventListener('click', () => modal.remove());
        modal.querySelector('#save-roles').addEventListener('click', async () => {
            const selected = [...modal.querySelectorAll('input[name=rol]:checked')].map(i => i.value);
            const esProf = modal.querySelector('#es_profesor').checked;
            const esPers = modal.querySelector('#es_personal').checked;
            try {
                await api.put(`/admin/usuarios/${userId}/roles`, { roles: selected, es_profesor: esProf, es_personal: esPers });
                showToast('Roles actualizados ✅', 'success');
                modal.remove();
                this._load();
            } catch (err) { showToast(err.message, 'error'); }
        });
    }

    // ✅ MODAL DE APTO FÍSICO — UNO SOLO POR USUARIO
    async _openAptoModal(userId) {
        const modal = document.createElement('div');
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center;padding:1rem';
        modal.innerHTML = `<div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;min-width:420px;max-width:95vw" id="apto-content"><div class="loading"><div class="spinner"></div></div></div>`;
        document.body.appendChild(modal);

        try {
            const data = await api.get(`/admin/usuarios/${userId}/apto`);
            const content = modal.querySelector('#apto-content');
            
            const isNoApto = data.aptitud_fisica === 'NO APTO';
            const vencido = data.fecha_vencimiento_apto && new Date(data.fecha_vencimiento_apto) < new Date();
            
            content.innerHTML = `
                <h2 style="font-weight:800;margin-bottom:.5rem">Apto Físico</h2>
                <p style="color:var(--color-text-muted);font-size:.875rem;margin-bottom:1.5rem">
                    <strong>${data.nombre} ${data.apellido}</strong>
                </p>
                
                ${isNoApto ? `
                    <div style="background:#fee2e2;color:#991b1b;padding:1rem;border-radius:8px;margin-bottom:1rem;font-size:.875rem">
                        ⚠️ Este usuario tiene el apto físico en estado <strong>NO APTO</strong>. No podrá inscribirse ni pagar actividades.
                    </div>
                ` : ''}
                ${vencido ? `
                    <div style="background:#fef3c7;color:#92400e;padding:1rem;border-radius:8px;margin-bottom:1rem;font-size:.875rem">
                        ⚠️ El apto físico está <strong>vencido</strong> (${new Date(data.fecha_vencimiento_apto).toLocaleDateString('es-AR')}). No podrá inscribirse ni pagar actividades.
                    </div>
                ` : ''}
                
                <form id="apto-form">
                    <div class="form-group">
                        <label>Aptitud Física</label>
                        <select name="aptitud_fisica" class="form-control" id="select-apto" style="border-color:${isNoApto ? 'var(--color-danger)' : 'var(--color-success)'};font-weight:600">
                            <option value="APTO" ${data.aptitud_fisica === 'APTO' ? 'selected' : ''}>✅ APTO</option>
                            <option value="NO APTO" ${data.aptitud_fisica === 'NO APTO' ? 'selected' : ''}>❌ NO APTO</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Fecha de Vencimiento del Apto</label>
                        <input type="date" name="fecha_vencimiento_apto" class="form-control" value="${data.fecha_vencimiento_apto ? data.fecha_vencimiento_apto.split('T')[0] : ''}"/>
                    </div>
                    <div style="display:flex;gap:1rem;margin-top:1.5rem">
                        <button type="submit" class="btn btn-primary" style="flex:1">GUARDAR</button>
                        <button type="button" id="close-apto" class="btn btn-outline" style="flex:1">CERRAR</button>
                    </div>
                </form>
            `;

            content.querySelector('#select-apto').addEventListener('change', (e) => {
                e.target.style.borderColor = e.target.value === 'NO APTO' ? 'var(--color-danger)' : 'var(--color-success)';
            });

            content.querySelector('#apto-form').addEventListener('submit', async (e) => {
                e.preventDefault();
                const fd = new FormData(e.target);
                try {
                    await api.put(`/admin/usuarios/${userId}/apto`, {
                        aptitud_fisica: fd.get('aptitud_fisica'),
                        fecha_vencimiento_apto: fd.get('fecha_vencimiento_apto') || null
                    });
                    showToast('Apto físico actualizado ✅', 'success');
                    modal.remove();
                } catch (err) { showToast(err.message, 'error'); }
            });

            content.querySelector('#close-apto').addEventListener('click', () => modal.remove());
        } catch (err) {
            modal.querySelector('#apto-content').innerHTML = `
                <p style="color:var(--color-danger)">${err.message || 'Error al cargar datos.'}</p>
                <button id="close-apto" class="btn btn-outline" style="margin-top:1rem;width:100%">CERRAR</button>
            `;
            modal.querySelector('#close-apto').addEventListener('click', () => modal.remove());
        }

        modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
    }

    // ✅ NUEVO MODAL: ACTIVIDADES INSCRIPTAS DEL CLIENTE
    async _openActividadesModal(userId, nombreUsuario) {
        const modal = document.createElement('div');
        modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center;overflow-y:auto;padding:1rem';
        modal.innerHTML = `<div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;min-width:600px;max-width:95vw;margin:auto" id="acts-content"><div class="loading"><div class="spinner"></div></div></div>`;
        document.body.appendChild(modal);

        try {
            const actividades = await api.get(`/admin/usuarios/${userId}/actividades`);
            const content = modal.querySelector('#acts-content');
            
            content.innerHTML = `
                <h2 style="font-weight:800;margin-bottom:.5rem">Actividades Inscriptas</h2>
                <p style="color:var(--color-text-muted);font-size:.875rem;margin-bottom:1.5rem">
                    <strong>${nombreUsuario}</strong>
                </p>
                ${(actividades || []).length ? `
                    <div style="display:flex;flex-direction:column;gap:.75rem">
                        ${actividades.map(a => {
                            const pagoVigente = a.pago_mensual === 'SI' && a.fecha_vencimiento && new Date(a.fecha_vencimiento) >= new Date();
                            return `
                                <div style="border:1px solid var(--color-border);border-radius:8px;padding:1rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.75rem">
                                    <div style="flex:1;min-width:200px">
                                        <h3 style="font-weight:700;margin-bottom:.25rem">${a.nombre_actividad}</h3>
                                        <p style="font-size:.8rem;color:var(--color-text-muted)">
                                            ${a.dias || ''} ${a.horario ? '• ' + a.horario : ''}
                                        </p>
                                        <p style="font-size:.8rem;color:var(--color-text-muted);margin-top:.25rem">
                                            Precio: <strong>$${Number(a.precio_mensual).toLocaleString('es-AR')}/mes</strong>
                                        </p>
                                    </div>
                                    <div style="display:flex;gap:.5rem;flex-wrap:wrap;align-items:center">
                                        <span class="badge ${pagoVigente ? 'badge-success' : 'badge-danger'}">
                                            ${pagoVigente ? '✓ Pago vigente' : '⚠️ Pago vencido'}
                                        </span>
                                        <span class="badge ${a.aptitud_fisica === 'APTO' ? 'badge-success' : 'badge-danger'}">
                                            ${a.aptitud_fisica}
                                        </span>
                                        ${a.fecha_vencimiento ? `<span style="font-size:.75rem;color:var(--color-text-muted)">Vence: ${new Date(a.fecha_vencimiento).toLocaleDateString('es-AR')}</span>` : ''}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                ` : '<p style="color:var(--color-text-muted);text-align:center;padding:2rem">Este usuario no está inscripto en ninguna actividad.</p>'}
                <button id="close-acts" class="btn btn-outline" style="margin-top:1.5rem;width:100%">CERRAR</button>
            `;

            content.querySelector('#close-acts').addEventListener('click', () => modal.remove());
        } catch (err) {
            modal.querySelector('#acts-content').innerHTML = `
                <p style="color:var(--color-danger)">Error al cargar actividades.</p>
                <button id="close-acts" class="btn btn-outline" style="margin-top:1rem;width:100%">CERRAR</button>
            `;
            modal.querySelector('#close-acts').addEventListener('click', () => modal.remove());
        }

        modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
    }

  // --- MODAL DE ASISTENCIAS (con columna Observación) ---
  async _openAsistenciasModal(userId) {
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center;overflow-y:auto;padding:1rem';
    modal.innerHTML = `<div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;min-width:700px;max-width:95vw;margin:auto" id="asist-content"><div class="loading"><div class="spinner"></div></div></div>`;
    document.body.appendChild(modal);

    try {
        const asistencias = await api.get(`/asistencias/usuario/${userId}?dias=30`);
        const content = modal.querySelector('#asist-content');
        
        content.innerHTML = `
            <h2 style="font-weight:800;margin-bottom:1.5rem">Asistencias (últimos 30 días)</h2>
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
                                    <td style="padding:.75rem;color:var(--color-text-muted);max-width:250px;word-wrap:break-word">${a.observacion || '—'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : '<p style="color:var(--color-text-muted);text-align:center;padding:2rem">Sin asistencias en los últimos 30 días.</p>'}
            <button id="close-asist" class="btn btn-outline" style="margin-top:1rem;width:100%">CERRAR</button>
        `;

        content.querySelector('#close-asist')?.addEventListener('click', () => modal.remove());
    } catch (err) {
        modal.querySelector('#asist-content').innerHTML = `
            <p style="color:var(--color-danger)">Error al cargar asistencias.</p>
            <button id="close-asist" class="btn btn-outline" style="margin-top:1rem;width:100%">CERRAR</button>
        `;
        modal.querySelector('#close-asist')?.addEventListener('click', () => modal.remove());
    }

    modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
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