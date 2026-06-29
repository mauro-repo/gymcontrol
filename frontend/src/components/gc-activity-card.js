// components/gc-activity-card.js

class GcActivityCard extends HTMLElement {
  static get observedAttributes() {
    return ['activity-id','nombre','descripcion','precio','dias','horario','imagen'];
  }

  connectedCallback() { this.render(); }
  attributeChangedCallback() { this.render(); }

  render() {
    const id          = this.getAttribute('activity-id') || '';
    const nombre      = this.getAttribute('nombre') || '';
    const descripcion = this.getAttribute('descripcion') || '';
    const precio      = this.getAttribute('precio') || '0';
    const dias        = this.getAttribute('dias') || '';
    const horario     = this.getAttribute('horario') || '';
    const imagen      = this.getAttribute('imagen') || '';

    this.innerHTML = `
      <a href="/actividades/${id}" data-link class="card activity-card" style="text-decoration:none;display:block">
        ${imagen
          ? `<div class="card__img"><img src="${imagen}" alt="${nombre}" loading="lazy" /></div>`
          : `<div class="card__img card__img--placeholder"><span>💪</span></div>`
        }
        <div class="card__body">
          <h3 class="card__title">${nombre}</h3>
          <p class="card__text">${descripcion.slice(0, 100)}${descripcion.length > 100 ? '...' : ''}</p>
          <div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:.75rem">
            ${dias    ? `<span class="badge badge-info">${dias}</span>` : ''}
            ${horario ? `<span class="badge" style="background:var(--color-bg-secondary)">${horario}</span>` : ''}
          </div>
          <div class="card__footer">
            <span class="badge badge-primary">$${Number(precio).toLocaleString('es-AR')}/mes</span>
          </div>
        </div>
      </a>
    `;
  }
}

customElements.define('gc-activity-card', GcActivityCard);