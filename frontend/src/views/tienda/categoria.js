// views/tienda/categoria.js
import { api, resolveFoto } from '../../services/api.service.js';
import { cartService } from '../../services/cart.service.js';
import { showToast } from '../../components/gc-toast.js';

export default class CategoriaView {
  constructor(el, params) {
    this.el = el;
    this.catId = params.id;
  }

  async render() {
    this.el.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;

    const [cats, prods, catData] = await Promise.all([
      api.get('/tienda/categorias').catch(() => []),
      api.get(`/tienda/categorias/${this.catId}/productos`).catch(() => []),
      api.get(`/tienda/categorias`).catch(() => [])
    ]);

    const categoria = (catData || []).find(c => String(c.id_categoria) === String(this.catId));
    const subcats   = await api.get('/tienda/subcategorias').catch(() => []);
    const misSubs   = (subcats || []).filter(s => String(s.id_categoria) === String(this.catId));

    this._prods   = prods || [];
    this._cats    = cats || [];
    this._misSubs = misSubs;
    this._categoria = categoria;
    this._filtroSub = null;

    this._renderLayout();
  }

  _renderLayout() {
    const filtered = this._filtroSub
      ? this._prods.filter(p => String(p.id_subcategoria) === String(this._filtroSub))
      : this._prods;

    this.el.innerHTML = `
      <div class="container" style="padding-top:2rem;padding-bottom:4rem">
        <a href="/tienda" data-link style="color:var(--color-primary);font-weight:600;font-size:.875rem">← Tienda</a>
        ${this._categoria ? `<h1 style="font-size:2rem;font-weight:900;text-transform:uppercase;margin:1rem 0">${this._categoria.nombre}</h1>` : ''}
        <div class="tienda-layout">
          <!-- Sidebar categorías -->
          <aside class="tienda-sidebar">
            <h3>Categorías</h3>
            <a href="/tienda" data-link>Todas</a>
            ${this._cats.map(c => `
              <a href="/tienda/categoria/${c.id_categoria}" data-link
                 class="${String(c.id_categoria) === String(this.catId) ? 'active' : ''}">
                ${c.nombre}
              </a>
            `).join('')}
            ${this._misSubs.length ? `
              <h3 style="margin-top:1.5rem">Subcategorías</h3>
              <a href="#" class="sub-filter ${!this._filtroSub ? 'active' : ''}" data-sub="">Todas</a>
              ${this._misSubs.map(s => `
                <a href="#" class="sub-filter ${String(this._filtroSub) === String(s.id_subcategoria) ? 'active' : ''}"
                   data-sub="${s.id_subcategoria}">${s.nombre}</a>
              `).join('')}
            ` : ''}
          </aside>

          <!-- Productos -->
          <div class="product-grid">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:.75rem">
              <p style="color:var(--color-text-muted)">${filtered.length} producto${filtered.length !== 1 ? 's' : ''}</p>
              <select id="sort-select" class="form-control" style="width:auto">
                <option value="">Ordenar por</option>
                <option value="precio-asc">Precio: menor a mayor</option>
                <option value="precio-desc">Precio: mayor a menor</option>
                <option value="nombre">Nombre A-Z</option>
              </select>
            </div>
            ${filtered.length ? `
              <div class="grid grid-4" id="products-grid">
                ${filtered.map(p => this._productCard(p)).join('')}
              </div>
            ` : `
              <div style="text-align:center;padding:4rem">
                <p style="color:var(--color-text-muted);font-size:1.1rem">No hay productos en esta categoría.</p>
                <a href="/tienda" data-link class="btn btn-primary" style="margin-top:1rem">Ver toda la tienda</a>
              </div>
            `}
          </div>
        </div>
      </div>
    `;

    this.el.querySelectorAll('.sub-filter').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        this._filtroSub = btn.dataset.sub || null;
        this._renderLayout();
      });
    });

    this.el.querySelector('#sort-select')?.addEventListener('change', e => {
      const val = e.target.value;
      let sorted = [...filtered];
      if (val === 'precio-asc')  sorted.sort((a, b) => a.precio - b.precio);
      if (val === 'precio-desc') sorted.sort((a, b) => b.precio - a.precio);
      if (val === 'nombre')      sorted.sort((a, b) => a.nombre.localeCompare(b.nombre));
      this.el.querySelector('#products-grid').innerHTML = sorted.map(p => this._productCard(p)).join('');
      this._bindCartButtons();
    });

    this._bindCartButtons();
  }

  _productCard(p) {
    return `
      <div class="product-card">
        <a href="/tienda/producto/${p.id_producto}" data-link class="product-card__img">
          ${p.imagen_url
			? `<img src="${resolveFoto(p.imagen_url)}" alt="${p.nombre}" loading="lazy" />`
			: `<div class="product-card__img-placeholder">📦</div>`
		  }
        </a>
        <div class="product-card__body">
          ${p.marca ? `<p class="product-card__brand">${p.marca}</p>` : ''}
          <h3 class="product-card__name">${p.nombre}</h3>
          <p class="product-card__price">$${Number(p.precio).toLocaleString('es-AR')}</p>
        </div>
        <div class="product-card__actions">
          <button class="btn btn-primary"
            data-add-cart data-id="${p.id_producto}"
            data-nombre="${p.nombre.replace(/"/g, '&quot;')}"
            data-precio="${p.precio}"
            data-img="${p.imagen_url || ''}"
            data-marca="${p.marca || ''}"
            ${p.stock <= 0 ? 'disabled style="opacity:.5"' : ''}>
            ${p.stock > 0 ? 'AGREGAR AL CARRITO' : 'SIN STOCK'}
          </button>
        </div>
      </div>
    `;
  }

  _bindCartButtons() {
    this.el.querySelectorAll('[data-add-cart]').forEach(btn => {
      btn.addEventListener('click', () => {
        cartService.addItem({
          id_producto: btn.dataset.id,
          nombre:      btn.dataset.nombre,
          precio:      Number(btn.dataset.precio),
          imagen_url:  btn.dataset.img,
          marca:       btn.dataset.marca
        });
        showToast(`${btn.dataset.nombre} agregado al carrito 🛒`, 'success');
      });
    });
  }
}