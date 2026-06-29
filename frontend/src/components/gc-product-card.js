// components/gc-product-card.js
import { cartService } from '../services/cart.service.js';
import { showToast } from './gc-toast.js';

class GcProductCard extends HTMLElement {
  static get observedAttributes() {
    return ['product-id', 'nombre', 'precio', 'marca', 'imagen', 'stock'];
  }

  connectedCallback() { this.render(); }
  attributeChangedCallback() { this.render(); }

  render() {
    const id     = this.getAttribute('product-id') || '';
    const nombre = this.getAttribute('nombre') || '';
    const precio = this.getAttribute('precio') || '0';
    const marca  = this.getAttribute('marca') || '';
    const imagen = this.getAttribute('imagen') || '';
    const stock  = Number(this.getAttribute('stock') || 0);

    this.innerHTML = `
      <div class="product-card">
        <a href="/tienda/producto/${id}" data-link class="product-card__img">
          ${imagen
            ? `<img src="${imagen}" alt="${nombre}" loading="lazy" />`
            : `<div class="product-card__img-placeholder">📦</div>`
          }
        </a>
        <div class="product-card__body">
          ${marca ? `<p class="product-card__brand">${marca}</p>` : ''}
          <h3 class="product-card__name">${nombre}</h3>
          <p class="product-card__price">$${Number(precio).toLocaleString('es-AR')}</p>
        </div>
        <div class="product-card__actions">
          <button class="btn btn-primary add-to-cart-btn" ${stock <= 0 ? 'disabled style="opacity:.5"' : ''}>
            ${stock > 0 ? 'AGREGAR AL CARRITO' : 'SIN STOCK'}
          </button>
        </div>
      </div>
    `;

    this.querySelector('.add-to-cart-btn')?.addEventListener('click', () => {
      cartService.addItem({ id_producto: id, nombre, precio: Number(precio), imagen_url: imagen, marca });
      showToast(`${nombre} agregado al carrito 🛒`, 'success');
    });
  }
}

customElements.define('gc-product-card', GcProductCard);