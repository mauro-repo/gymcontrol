// components/gc-footer.js
import { api } from '../services/api.service.js';

class GcFooter extends HTMLElement {
  async connectedCallback() {
    let config = {};
    try { 
      // ✅ AHORA USA EL ENDPOINT PÚBLICO (no requiere login)
      const data = await api.get('/configuracion/publica');
      config = data || {}; 
    } catch (err) {
      console.warn('No se pudo cargar la configuración pública:', err);
    }
    this._render(config);
  }

  _render(config) {
    const links = [];
    if (config.whatsapp) links.push(`<a href="https://wa.me/${config.whatsapp.replace(/\D/g,'')}" target="_blank" rel="noopener" class="footer-link">📱 ${config.whatsapp}</a>`);
    if (config.telefono_gym) links.push(`<a href="tel:${config.telefono_gym}" class="footer-link">📞 ${config.telefono_gym}</a>`);
    if (config.email_gym) links.push(`<a href="mailto:${config.email_gym}" class="footer-link">✉️ ${config.email_gym}</a>`);
    if (config.domicilio_gym) links.push(`<span class="footer-link">📍 ${config.domicilio_gym}</span>`);
    if (config.instagram) links.push(`<a href="${config.instagram}" target="_blank" rel="noopener" class="footer-link">📸 Instagram</a>`);
    if (config.facebook) links.push(`<a href="${config.facebook}" target="_blank" rel="noopener" class="footer-link">👍 Facebook</a>`);

    this.innerHTML = `
      <footer style="background:var(--color-header-bg);color:rgba(255,255,255,.6);padding:2.5rem 1.5rem;margin-top:auto;border-top:2px solid var(--color-primary)">
        <div class="container">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:2rem">
            <div>
              <span style="font-size:1.25rem;font-weight:900;color:white">GYM<span style="color:var(--color-primary)">CONTROL</span></span>
              <p style="font-size:.8rem;margin-top:.25rem">© ${new Date().getFullYear()} ${config.nombre_gimnasio || 'GymControl'}. Todos los derechos reservados.</p>
            </div>
            ${links.length ? `
              <div style="display:flex;flex-direction:column;gap:.5rem">
                <h4 style="color:var(--color-primary);font-size:.75rem;text-transform:uppercase;letter-spacing:.1em;margin-bottom:.25rem">Contacto</h4>
                ${links.join('')}
              </div>
            ` : ''}
            <nav style="display:flex;gap:1.5rem;flex-wrap:wrap">
              <a href="/actividades" data-link class="footer-nav-link">Actividades</a>
              <a href="/tienda" data-link class="footer-nav-link">Tienda</a>
              <a href="/staff" data-link class="footer-nav-link">Staff</a>
              <a href="/login" data-link class="footer-nav-link">Ingresar</a>
            </nav>
          </div>
        </div>
      </footer>
      <style>
        .footer-link { color:rgba(255,255,255,.7); font-size:.875rem; text-decoration:none; transition: color .2s; }
        .footer-link:hover { color:var(--color-primary); }
        .footer-nav-link { color:rgba(255,255,255,.6); font-size:.875rem; text-decoration:none; transition:color .2s; }
        .footer-nav-link:hover { color:var(--color-primary); }
      </style>
    `;
  }
}
customElements.define('gc-footer', GcFooter);