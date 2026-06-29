// components/gc-product-tour.js
export class ProductTour {
  constructor(steps) {
    this.steps = steps;
    this.current = 0;
  }

  start() {
    this._overlay = document.createElement('div');
    this._overlay.style.cssText = `
      position:fixed;inset:0;background:rgba(0,0,0,0.7);z-index:9998;
      display:flex;align-items:center;justify-content:center;
    `;
    this._card = document.createElement('div');
    this._card.style.cssText = `
      background:var(--color-bg-card);border-radius:16px;
      padding:2rem;max-width:460px;width:90%;position:relative;
      border-top:4px solid var(--color-primary);
    `;
    this._overlay.appendChild(this._card);
    document.body.appendChild(this._overlay);
    this._render();
  }

  _render() {
    const step = this.steps[this.current];
    this._card.innerHTML = `
      <div style="font-size:2.5rem;margin-bottom:1rem">${step.icon || '🏋️'}</div>
      <p style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:.1em;color:var(--color-primary);margin-bottom:.5rem">
        Paso ${this.current + 1} de ${this.steps.length}
      </p>
      <h3 style="font-size:1.25rem;font-weight:800;margin-bottom:.75rem">${step.title}</h3>
      <p style="color:var(--color-text-muted);line-height:1.6;margin-bottom:1.5rem">${step.text}</p>
      <div style="display:flex;justify-content:space-between;align-items:center">
        ${this.current > 0 ? '<button id="tour-prev" class="btn btn-outline" style="padding:.5rem 1rem">← Anterior</button>' : '<div></div>'}
        <button id="tour-next" class="btn btn-primary" style="padding:.5rem 1.5rem">
          ${this.current === this.steps.length - 1 ? 'Comenzar ✓' : 'Siguiente →'}
        </button>
      </div>
    `;
    this._card.querySelector('#tour-next')?.addEventListener('click', () => {
      if (this.current < this.steps.length - 1) { this.current++; this._render(); }
      else this._finish();
    });
    this._card.querySelector('#tour-prev')?.addEventListener('click', () => {
      if (this.current > 0) { this.current--; this._render(); }
    });
  }

  _finish() {
    this._overlay.remove();
    if (this.onFinish) this.onFinish();
  }
}

export const tourSteps = {
  CLIENTE: [
    { icon: '👋', title: '¡Bienvenido a GymControl!', text: 'Te guiaremos por las funciones principales de tu cuenta de cliente.' },
    { icon: '🏃', title: 'Actividades', text: 'Explorá todas las actividades disponibles y anotate en las que quieras. Pagá la mensualidad desde tu perfil.' },
    { icon: '✅', title: 'Asistencias', text: 'Marcá tu asistencia ingresando tu CUIT/DNI y contraseña. El administrador la aprobará.' },
    { icon: '🛒', title: 'Tienda', text: 'Comprá suplementos y accesorios directamente desde la tienda. Guardamos tus últimas 5 compras.' },
    { icon: '👤', title: 'Tu Perfil', text: 'Actualizá tus datos, cambiá tu contraseña o foto desde la sección Mi Perfil.' }
  ],
  STAFF: [
    { icon: '👋', title: '¡Bienvenido al Staff!', text: 'Como miembro del staff tenés acceso a funciones especiales.' },
    { icon: '⏰', title: 'Horario de Salida', text: 'Además de marcar entrada, podés registrar tu hora de salida. El admin la aprobará.'},
  ],
}
