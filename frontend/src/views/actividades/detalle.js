// views/actividades/detalle.js
import { api, resolveFoto } from '../../services/api.service.js';
import { authStore } from '../../core/store.js';
import { showToast } from '../../components/gc-toast.js';

export default class ActividadDetalleView {
  constructor(el, params) {
    this.el = el;
    this.id = params.id;
  }

  async render() {
    this.el.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    let act = null;
    try { act = await api.get(`/actividades/${this.id}`); } catch {}
    if (!act) { this.el.innerHTML = `<div class="container section"><p>Actividad no encontrada.</p></div>`; return; }

    const user = authStore.get('user');
    const isCliente = user?.roles?.includes('CLIENTE');

    this.el.innerHTML = `
      <div class="container section">
        <a href="/actividades" data-link style="color:var(--color-primary);font-weight:600;font-size:.875rem">← Volver a actividades</a>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:3rem;margin-top:2rem" class="act-detalle-grid">
          <div>
            ${act.imagen_url
			  ? `<img src="${resolveFoto(act.imagen_url)}" alt="${act.nombre_actividad}" style="width:100%;border-radius:16px;object-fit:cover;aspect-ratio:4/3" />`
			  : `<div style="width:100%;background:linear-gradient(135deg,#1a1a1a,#333);border-radius:16px;aspect-ratio:4/3;display:flex;align-items:center;justify-content:center;font-size:8rem">💪</div>`
			}
          </div>
          <div>
            <h1 style="font-size:2.5rem;font-weight:900;text-transform:uppercase;letter-spacing:-.03em;margin-bottom:1rem">${act.nombre_actividad}</h1>
            <p style="color:var(--color-text-muted);line-height:1.7;margin-bottom:1.5rem">${act.descripcion || ''}</p>
            <div style="display:flex;flex-direction:column;gap:.75rem;margin-bottom:2rem">
              ${act.dias ? `<div style="display:flex;gap:.5rem;align-items:center"><strong>📅 Días:</strong> <span>${act.dias}</span></div>` : ''}
              ${act.horario ? `<div style="display:flex;gap:.5rem;align-items:center"><strong>🕐 Horario:</strong> <span>${act.horario}</span></div>` : ''}
              ${act.duracion ? `<div style="display:flex;gap:.5rem;align-items:center"><strong>⏱ Duración:</strong> <span>${act.duracion} minutos</span></div>` : ''}
            </div>
            <div style="background:var(--color-bg-secondary);border-radius:12px;padding:1.5rem;margin-bottom:2rem">
              <p style="font-size:2rem;font-weight:900;color:var(--color-primary)">$${Number(act.precio_mensual).toLocaleString('es-AR')}<span style="font-size:1rem;font-weight:400;color:var(--color-text-muted)">/mes</span></p>
            </div>
            ${isCliente
              ? `<button class="btn btn-primary" style="width:100%;font-size:1rem;padding:1rem" id="btn-inscribir">INSCRIBIRSE / PAGAR MENSUALIDAD</button>`
              : user
                ? `<p style="color:var(--color-text-muted)">Tu cuenta no tiene el rol de cliente para inscribirse.</p>`
                : `<a href="/login" data-link class="btn btn-primary" style="width:100%;font-size:1rem;padding:1rem;text-align:center">INGRESÁ PARA INSCRIBIRTE</a>`
            }
          </div>
        </div>
        ${act.profesores_detalle?.length ? `
          <div style="margin-top:3rem">
            <h2 class="section-title" style="font-size:1.5rem">Profesores</h2>
            <div class="grid grid-3" style="margin-top:1.5rem">
              ${act.profesores_detalle.map(p => `
                <a href="/staff" data-link class="staff-card" style="text-decoration:none;cursor:pointer">
                  ${p.foto ? `<img src="${resolveFoto(p.foto)}" class="staff-card__avatar" alt="" />`
					: `<div class="staff-card__avatar-placeholder">${(p.nombre || 'P')[0]}</div>`}
                  <div class="staff-card__name">${p.nombre} ${p.apellido}</div>
                  <div class="staff-card__role">Profesor</div>
                  <p class="staff-card__desc">${(p.descripcion || '').slice(0, 80)}${p.descripcion?.length > 80 ? '...' : ''}</p>
                </a>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    this.el.querySelector('#btn-inscribir')?.addEventListener('click', () => this._inscribir(act));
  }

  async _inscribir(act) {
    const user = authStore.get('user');
    
    // Validación de rol CLIENTE
    if (!user?.roles?.includes('CLIENTE')) {
        showToast('Solo usuarios con rol CLIENTE pueden inscribirse', 'error');
        return;
    }

    // Abrir modal de pago (igual que en perfil)
    this._abrirModalPago(act);
  }

  _abrirModalPago(act) {
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center;padding:1rem';
    modal.innerHTML = `
        <div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;min-width:380px;max-width:95vw">
            <h2 style="font-weight:800;margin-bottom:1rem">${act.nombre_actividad} — Inscripción y Pago</h2>
            <p style="font-size:1.5rem;font-weight:900;color:var(--color-accent-light);margin-bottom:1.5rem">
                $${Number(act.precio_mensual).toLocaleString('es-AR')} <span style="font-size:.9rem;font-weight:400;color:var(--color-text-muted)">/mes</span>
            </p>
            <p style="font-size:.85rem;color:var(--color-text-muted);margin-bottom:1rem">
                Al confirmar, quedarás inscripto/a y tu pago tendrá vigencia por 30 días.
            </p>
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
    modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });

    modal.querySelector('#confirmar-pago').addEventListener('click', async () => {
        const metodo = modal.querySelector('input[name=metodo]:checked').value;
        const errEl = modal.querySelector('#pago-error');
        const btn = modal.querySelector('#confirmar-pago');
        errEl.style.display = 'none';
        btn.disabled = true;
        btn.textContent = 'Procesando...';

        try {
            if (metodo === 'mercadopago') {
                // Mercado Pago → crear preferencia y redirigir
                const data = await api.post('/pagos/preferencia-actividad', { id_actividad: act.id_actividad });
                modal.remove();
                window.open(data.sandbox_init_point || data.init_point, '_blank');
                showToast('Redirigiendo a Mercado Pago...', 'info');
            } else {
                // Pago simulado (efectivo/transferencia) → inscribir + pagar
                await api.post('/usuarios/perfil/inscribir-y-pagar', { id_actividad: act.id_actividad });
                modal.remove();
                showToast('¡Inscripción y pago realizados! ✅', 'success');
                setTimeout(() => window.router.navigate('/perfil'), 1200);
            }
        } catch (err) {
            errEl.textContent = err.message;
            errEl.style.display = 'block';
            btn.disabled = false;
            btn.textContent = 'CONFIRMAR PAGO';
        }
    });
  }
}