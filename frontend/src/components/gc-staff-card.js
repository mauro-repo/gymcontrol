// components/gc-staff-card.js

class GcStaffCard extends HTMLElement {
  static get observedAttributes() {
    return ['staff-id','nombre','apellido','rol','descripcion','foto'];
  }

  connectedCallback() { this.render(); }
  attributeChangedCallback() { this.render(); }

  render() {
    const id          = this.getAttribute('staff-id') || '';
    const nombre      = this.getAttribute('nombre') || '';
    const apellido    = this.getAttribute('apellido') || '';
    const rol         = this.getAttribute('rol') || 'Profesor';
    const descripcion = this.getAttribute('descripcion') || '';
    const foto        = this.getAttribute('foto') || '';

    this.innerHTML = `
      <div class="staff-card" data-staff-id="${id}" style="cursor:pointer">
        ${foto
          ? `<img src="${foto}" class="staff-card__avatar" alt="${nombre}" loading="lazy" />`
          : `<div class="staff-card__avatar-placeholder">${(nombre || 'S')[0]}</div>`
        }
        <div class="staff-card__name">${nombre} ${apellido}</div>
        <div class="staff-card__role">${rol}</div>
        <p class="staff-card__desc">${descripcion.slice(0, 80)}${descripcion.length > 80 ? '...' : ''}</p>
      </div>
    `;
  }
}

customElements.define('gc-staff-card', GcStaffCard);