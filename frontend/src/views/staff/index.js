// views/staff/index.js
import { api, resolveFoto } from '../../services/api.service.js';

export default class StaffView {
  constructor(el) { this.el = el; }

  async render() {
    this.el.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    let staff = [];
    try { staff = await api.get('/staff') || []; } catch {}

    this.el.innerHTML = `
      <div class="container section">
        <h1 class="section-title">Nuestro Staff</h1>
        <p class="section-subtitle">Conocé a los profesionales que te van a guiar</p>
        <div class="grid grid-4">
          ${staff.map(s => this._cardHTML(s)).join('')}
        </div>
      </div>
      <div id="staff-modal" style="display:none;position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9000;align-items:center;justify-content:center">
        <div id="staff-modal-content" style="background:var(--color-bg-card);border-radius:16px;padding:2rem;max-width:560px;width:90%;max-height:80vh;overflow-y:auto"></div>
      </div>
    `;

    this.el.querySelectorAll('[data-staff-id]').forEach(btn => {
      btn.addEventListener('click', () => this._showModal(staff, btn.dataset.staffId));
    });
    this.el.querySelector('#staff-modal')?.addEventListener('click', e => {
      if (e.target === this.el.querySelector('#staff-modal')) {
        this.el.querySelector('#staff-modal').style.display = 'none';
      }
    });
  }

  _cardHTML(s) {
    return `
      <div class="staff-card" style="cursor:pointer" data-staff-id="${s.id_usuario}">
        ${s.foto
          ? `<img src="${resolveFoto(s.foto)}" class="staff-card__avatar" alt="${s.nombre}" />`
          : `<div class="staff-card__avatar-placeholder">${(s.nombre || 'S')[0]}</div>`
        }
        <div class="staff-card__name">${s.nombre} ${s.apellido}</div>
        <div class="staff-card__role">${s.es_profesor ? 'Profesor' : 'Personal'}</div>
        <p class="staff-card__desc">${(s.descripcion || 'Click para ver más').slice(0, 80)}...</p>
      </div>
    `;
  }

  _showModal(staff, id) {
    const s = staff.find(x => String(x.id_usuario) === String(id));
    if (!s) return;
    const modal = this.el.querySelector('#staff-modal');
    const content = this.el.querySelector('#staff-modal-content');
    content.innerHTML = `
      <div style="text-align:center;margin-bottom:1.5rem">
        ${s.foto
          ? `<img src="${resolveFoto(s.foto)}" style="width:100px;height:100px;border-radius:50%;object-fit:cover;border:3px solid var(--color-primary);margin:0 auto" />`
          : `<div style="width:100px;height:100px;border-radius:50%;background:var(--color-primary);color:#1a1a1a;font-size:2.5rem;font-weight:900;display:flex;align-items:center;justify-content:center;margin:0 auto;border:3px solid var(--color-primary)">${(s.nombre || 'S')[0]}</div>`
        }
        <h2 style="font-size:1.5rem;font-weight:800;margin-top:1rem">${s.nombre} ${s.apellido}</h2>
        <span class="badge badge-primary" style="margin-top:.5rem">${s.es_profesor ? 'Profesor' : 'Personal'}</span>
      </div>
      <p style="color:var(--color-text-muted);line-height:1.7;margin-bottom:1.5rem">${s.descripcion || 'Sin descripción.'}</p>
      ${s.actividades?.length ? `
        <h3 style="font-size:.875rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;margin-bottom:1rem">Actividades que enseña</h3>
        <div style="display:flex;flex-direction:column;gap:.5rem">
          ${s.actividades.map(a => `
            <a href="/actividades/${a.id_actividad}" data-link style="display:flex;justify-content:space-between;align-items:center;padding:.75rem;background:var(--color-bg-secondary);border-radius:8px;color:var(--color-text)">
              <span style="font-weight:600">${a.nombre_actividad}</span>
              <span class="badge badge-primary">$${Number(a.precio_mensual).toLocaleString('es-AR')}/mes</span>
            </a>
          `).join('')}
        </div>
      ` : ''}
      <button style="margin-top:1.5rem;background:transparent;border:2px solid var(--color-border);border-radius:8px;padding:.75rem 1.5rem;cursor:pointer;font-weight:600;color:var(--color-text);width:100%" id="close-modal">Cerrar</button>
    `;
    modal.style.display = 'flex';
    content.querySelector('#close-modal')?.addEventListener('click', () => { modal.style.display = 'none'; });
  }
}