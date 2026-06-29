// views/actividades/index.js
import { api, resolveFoto } from '../../services/api.service.js';

export default class ActividadesView {
  constructor(el) { this.el = el; }

  async render() {
    this.el.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    let actividades = [];
    try { actividades = await api.get('/actividades') || []; } catch {}

    this.el.innerHTML = `
      <div class="container section">
        <h1 class="section-title">Actividades</h1>
        <p class="section-subtitle">Elegí tu disciplina y comenzá hoy</p>
        <div class="grid grid-3" id="acts-grid">
          ${actividades.map(a => this._cardHTML(a)).join('')}
        </div>
      </div>
    `;
  }

  _cardHTML(a) {
    return `
      <a href="/actividades/${a.id_actividad}" data-link class="card activity-card">
        ${a.imagen_url
		  ? `<div class="card__img"><img src="${resolveFoto(a.imagen_url)}" alt="${a.nombre_actividad}" /></div>`
		  : `<div class="card__img card__img--placeholder"><span>💪</span></div>`
		}
        <div class="card__body">
          <h3 class="card__title">${a.nombre_actividad}</h3>
          <p class="card__text">${(a.descripcion || '').slice(0, 100)}${a.descripcion?.length > 100 ? '...' : ''}</p>
          <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:.75rem">
            ${a.dias ? `<span class="badge badge-info">${a.dias}</span>` : ''}
            ${a.horario ? `<span class="badge" style="background:var(--color-bg-secondary)">${a.horario}</span>` : ''}
            ${a.duracion ? `<span class="badge" style="background:var(--color-bg-secondary)">${a.duracion} min</span>` : ''}
          </div>
          <div class="card__footer">
            <span class="badge badge-primary">$${Number(a.precio_mensual).toLocaleString('es-AR')}/mes</span>
            ${a.profesores ? `<span class="card__meta">Prof: ${a.profesores}</span>` : ''}
          </div>
        </div>
      </a>
    `;
  }
}