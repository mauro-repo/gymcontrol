// components/gc-header.js
import { authStore, uiStore, cartStore } from '../core/store.js';
import { authService } from '../services/auth.service.js';
import { bus } from '../core/events.js';
import { api, resolveFoto } from '../services/api.service.js';

class GcHeader extends HTMLElement {
  connectedCallback() {
    this._tiendaActiva = true;
    this.render();
    bus.on('auth:login', () => this.render());
    bus.on('auth:logout', () => this.render());
    bus.on('store:change', () => this._updateCartBadge());
    bus.on('tienda:changed', (e) => { this._tiendaActiva = e.detail.activa; this.render(); });
    this._loadTiendaEstado();
  }

  async _loadTiendaEstado() {
    try {
      const data = await api.get('/tienda/estado');
      this._tiendaActiva = data?.activa !== false;
    } catch { this._tiendaActiva = true; }
    this.render();
  }

  _updateCartBadge() {
    const badge = this.querySelector('#cart-badge');
    if (!badge) return;
    const items = cartStore.get('items') || [];
    const count = items.reduce((s, i) => s + i.cantidad, 0);
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }

  render() {
    const user = authStore.get('user');
    const isAuth = authStore.get('isAuth');
    const isAdmin = user?.roles?.includes('ADMINISTRADOR');
    const theme = uiStore.get('theme');
    const tienda = this._tiendaActiva !== false;
    const items = cartStore.get('items') || [];
    const cartCount = items.reduce((s, i) => s + i.cantidad, 0);

    this.innerHTML = `
      <header class="gc-header">
        <div class="container gc-header__inner">
          <a href="/" data-link class="gc-header__logo">
            <span class="logo-text">GYM <span style="color:var(--color-primary)">CONTROL</span></span>
          </a>
          <nav class="gc-header__nav">
            <a href="/actividades" data-link class="nav-link">Actividades</a>
            ${tienda ? '<a href="/tienda" data-link class="nav-link">Tienda</a>' : ''}
            <a href="/staff" data-link class="nav-link">Staff</a>
            ${isAdmin ? '<a href="/admin" data-link class="nav-link nav-link--admin">Admin</a>' : ''}
          </nav>
          <div class="gc-header__actions">
            ${tienda ? `
              <button class="icon-btn" id="search-btn" title="Buscar">🔍</button>
              <a href="/tienda/carrito" data-link class="cart-btn" title="Carrito" style="position:relative;color:white;font-size:1.25rem;">
                🛒 <span class="cart-badge" id="cart-badge" style="display:${cartCount > 0 ? 'flex' : 'none'}">${cartCount}</span>
              </a>
            ` : ''}
            <button class="icon-btn" id="theme-toggle" title="Cambiar tema">${theme === 'dark' ? '☀️' : '🌙'}</button>
            ${isAuth ? `
              <div class="user-menu" id="user-menu">
                <button class="user-btn" id="user-btn">
                  ${user.foto ? `<img src="${resolveFoto(user.foto)}" alt="" class="user-avatar"/>` : `<span class="user-avatar-placeholder">${user.nombre?.[0] || 'U'}</span>`}
                  <span class="user-name">${user.nombre}</span>
                </button>
                <div class="user-dropdown" id="user-dropdown" style="display:none">
                  <a href="/perfil" data-link>Mi Perfil</a>
                  ${isAdmin ? '<a href="/admin" data-link>Panel Admin</a>' : ''}
                  <button id="logout-btn">Cerrar sesión</button>
                </div>
              </div>
            ` : `<a href="/login" data-link class="btn btn-primary" style="padding:.5rem 1rem">Ingresar</a>`}
          </div>
          <button class="hamburger" id="hamburger">☰</button>
        </div>
      </header>
      <div class="search-overlay" id="search-overlay" style="display:none">
        <div class="search-box">
          <input type="text" id="search-input" placeholder="Buscar productos..." class="form-control"/>
          <button id="search-close">✕</button>
        </div>
        <div id="search-results"></div>
      </div>
    `;

    this.querySelector('#theme-toggle')?.addEventListener('click', () => this._toggleTheme());
    this.querySelector('#logout-btn')?.addEventListener('click', () => this._logout());
    this.querySelector('#hamburger')?.addEventListener('click', () => this._toggleMobileNav());
    this.querySelector('#user-btn')?.addEventListener('click', () => this._toggleDropdown());
    this.querySelector('#search-btn')?.addEventListener('click', () => this._toggleSearch());
    this.querySelector('#search-close')?.addEventListener('click', () => this._closeSearch());
    this.querySelector('#search-input')?.addEventListener('input', (e) => this._doSearch(e.target.value));
  }

  _toggleTheme() {
    const current = uiStore.get('theme');
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    uiStore.set('theme', next);
    this.render();
  }

  _logout() { authService.logout(); window.router.navigate('/'); }

  _toggleMobileNav() {
    const nav = this.querySelector('.mobile-nav');
    if (nav) nav.style.display = nav.style.display === 'none' ? 'flex' : 'none';
  }

  _toggleDropdown() {
    const dd = this.querySelector('#user-dropdown');
    dd.style.display = dd.style.display === 'none' ? 'flex' : 'none';
  }

  _openSearch() { this.querySelector('#search-overlay').style.display = 'flex'; }
  _closeSearch() { this.querySelector('#search-overlay').style.display = 'none'; }
  _toggleSearch() {
    const overlay = this.querySelector('#search-overlay');
    overlay.style.display = overlay.style.display === 'flex' ? 'none' : 'flex';
  }

  async _doSearch(q) {
    if (q.length < 2) return;
    try {
      const data = await api.get(`/tienda/productos/buscar?q=${encodeURIComponent(q)}`);
      this.querySelector('#search-results').innerHTML = (data || []).slice(0, 6).map(p => `
        <a href="/tienda/producto/${p.id_producto}" data-link class="search-result-item">
          <div><strong>${p.nombre}</strong> <span>$${p.precio}</span></div>
        </a>`).join('') || '<p style="padding:1rem">Sin resultados</p>';
    } catch {}
  }
}

customElements.define('gc-header', GcHeader);