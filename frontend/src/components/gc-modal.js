// components/gc-modal.js

export class GcModal {
  constructor({ title = '', content = '', onConfirm = null, confirmText = 'Confirmar', cancelText = 'Cancelar', showCancel = true } = {}) {
    this.title       = title;
    this.content     = content;
    this.onConfirm   = onConfirm;
    this.confirmText = confirmText;
    this.cancelText  = cancelText;
    this.showCancel  = showCancel;
    this._el         = null;
  }

  open() {
    this._el = document.createElement('div');
    this._el.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center;padding:1rem';
    this._el.innerHTML = `
      <div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;max-width:560px;width:100%;max-height:85vh;overflow-y:auto;box-shadow:0 25px 50px rgba(0,0,0,.5)">
        ${this.title ? `<h2 style="font-size:1.25rem;font-weight:800;margin-bottom:1.25rem">${this.title}</h2>` : ''}
        <div id="gc-modal-body">${this.content}</div>
        <div style="display:flex;gap:.75rem;margin-top:1.5rem;justify-content:flex-end">
          ${this.showCancel ? `<button id="gc-modal-cancel" class="btn btn-outline" style="padding:.5rem 1.5rem">${this.cancelText}</button>` : ''}
          ${this.onConfirm ? `<button id="gc-modal-confirm" class="btn btn-primary" style="padding:.5rem 1.5rem">${this.confirmText}</button>` : ''}
        </div>
      </div>
    `;
    document.body.appendChild(this._el);
    this._el.querySelector('#gc-modal-cancel')?.addEventListener('click', () => this.close());
    this._el.querySelector('#gc-modal-confirm')?.addEventListener('click', () => {
      if (this.onConfirm) this.onConfirm(this);
    });
    this._el.addEventListener('click', e => { if (e.target === this._el) this.close(); });
    return this;
  }

  close() { this._el?.remove(); this._el = null; }

  setContent(html) {
    const body = this._el?.querySelector('#gc-modal-body');
    if (body) body.innerHTML = html;
  }

  static confirm(message, title = '¿Estás seguro?') {
    return new Promise(resolve => {
      const modal = new GcModal({
        title, content: `<p style="color:var(--color-text-muted)">${message}</p>`,
        confirmText: 'Sí, confirmar',
        onConfirm: () => { modal.close(); resolve(true); }
      });
      modal.open();
      modal._el.querySelector('#gc-modal-cancel')?.addEventListener('click', () => resolve(false));
    });
  }
}