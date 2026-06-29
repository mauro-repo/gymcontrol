// views/home/index.js
import { api, resolveFoto } from '../../services/api.service.js';

export default class HomeView {
  constructor(el) { this.el = el; }

  async render() {
    this.el.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    const [actividades, categorias, tiendaData] = await Promise.allSettled([
      api.get('/actividades'),
      api.get('/tienda/categorias'),
      api.get('/tienda/estado')
    ]);

    const acts = actividades.value || [];
    const cats = categorias.value || [];
    const tiendaActiva = tiendaData.value?.activa !== false;

    this.el.innerHTML = `
      <!-- HERO -->
      <section class="hero">
        <div class="hero__content">
          <p class="hero__tag">Tu mejor versión empieza aquí</p>
          <h1 class="hero__title">ENTRENÁ.<br><span>SUPERÁTE.</span><br>DOMINÁ.</h1>
          <p class="hero__sub">El gimnasio premium que necesitás para alcanzar tus objetivos.</p>
          <div class="hero__ctas">
            <a href="/actividades" data-link class="btn btn-primary">Ver Actividades</a>
            <a href="/signup" data-link class="btn btn-outline" style="color:white;border-color:rgba(255,255,255,0.3)">Registrarse</a>
          </div>
        </div>
        <div class="hero__overlay"></div>
      </section>

      <!-- ACTIVIDADES -->
      <section class="section">
        <div class="container">
          <h2 class="section-title">Nuestras Actividades</h2>
          <p class="section-subtitle">Encontrá la disciplina que mejor se adapta a tus metas</p>
          <div class="grid grid-3">
            ${acts.slice(0,6).map(a => `
			  <a href="/actividades/${a.id_actividad}" data-link class="card activity-card">
				${a.imagen_url ? `<div class="card__img"><img src="${resolveFoto(a.imagen_url)}" alt="${a.nombre_actividad}" /></div>` : `<div class="card__img card__img--placeholder"><span>💪</span></div>`}
				<div class="card__body">
				  <h3 class="card__title">${a.nombre_actividad}</h3>
				  <p class="card__text">${(a.descripcion || '').slice(0,80)}...</p>
				  <div class="card__footer">
					<span class="badge badge-primary">$${a.precio_mensual}/mes</span>
					<span class="card__meta">${a.dias || ''}</span>
				  </div>
				</div>
			  </a>
			`).join('')}
          </div>
          <div style="text-align:center;margin-top:2rem">
            <a href="/actividades" data-link class="btn btn-outline">Ver todas →</a>
          </div>
        </div>
      </section>

      <!-- TIENDA CATEGORÍAS -->
      ${tiendaActiva && cats.length ? `
      <section class="section" style="background:var(--color-bg-secondary)">
        <div class="container">
          <h2 class="section-title">Tienda</h2>
          <p class="section-subtitle">Suplementos y equipamiento para tu entrenamiento</p>
          <div class="grid grid-4">
            ${cats.filter(c => c.activa).map(cat => `
			  <a href="/tienda/categoria/${cat.id_categoria}" data-link class="cat-card">
			    <div class="cat-card__img">
				  ${cat.imagen_url ? `<img src="${resolveFoto(cat.imagen_url)}" alt="${cat.nombre}" />` : `<span class="cat-card__icon">🛍️</span>`}
				</div>
				<h3 class="cat-card__name">${cat.nombre}</h3>
				</a>
			`).join('')}
          </div>
        </div>
      </section>` : ''}

      <!-- CTA FINAL -->
      <section class="cta-section">
        <div class="container" style="text-align:center">
          <h2 style="font-size:2.5rem;font-weight:900;text-transform:uppercase;margin-bottom:1rem">
            ¿Listo para empezar?
          </h2>
          <p style="color:var(--color-text-muted);margin-bottom:2rem">Unite hoy y transformá tu vida.</p>
          <a href="/signup" data-link class="btn btn-primary" style="font-size:1rem;padding:1rem 3rem">REGISTRARSE GRATIS</a>
        </div>
      </section>
    `;
  }
}