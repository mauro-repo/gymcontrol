// core/router.js
import { authStore } from './store.js';

const routes = {
  '/': () => import('../views/home/index.js'),
  '/login': () => import('../views/auth/login.js'),
  '/signup': () => import('../views/auth/signup.js'),
  '/actividades': () => import('../views/actividades/index.js'),
  '/actividades/:id': () => import('../views/actividades/detalle.js'),
  '/staff': () => import('../views/staff/index.js'),
  '/tienda': () => import('../views/tienda/index.js'),
  '/tienda/categoria/:id': () => import('../views/tienda/categoria.js'),
  '/tienda/producto/:id': () => import('../views/tienda/producto.js'),
  '/tienda/carrito': () => import('../views/tienda/carrito.js'),
  '/tienda/checkout': () => import('../views/tienda/checkout.js'),
  '/perfil': () => import('../views/perfil/index.js'),
  '/admin': () => import('../views/admin/index.js'),
  '/admin/usuarios': () => import('../views/admin/usuarios.js'),
  '/admin/actividades': () => import('../views/admin/actividades.js'),
  '/admin/tienda': () => import('../views/admin/tienda.js'),
  '/admin/asistencias': () => import('../views/admin/asistencias.js'),
  '/admin/staff': () => import('../views/admin/staff.js'),
  '/admin/config': () => import('../views/admin/configuracion.js'),
  '/404': () => import('../views/not-found.js'),
  '/admin/pedidos': () => import('../views/admin/pedidos.js'),
};

const protectedRoutes = ['/perfil', '/admin', '/admin/usuarios', '/admin/actividades',
  '/admin/tienda', '/admin/asistencias', '/admin/staff', '/admin/config'];

const adminRoutes = ['/admin', '/admin/usuarios', '/admin/actividades',
  '/admin/tienda', '/admin/asistencias', '/admin/staff', '/admin/pedidos', '/admin/config'];

export class Router {
  constructor(appEl) {
    this.appEl = appEl;
    this.currentView = null;
    window.addEventListener('popstate', () => this.render());
    document.addEventListener('click', (e) => {
      const link = e.target.closest('[data-link]');
      if (link) {
        e.preventDefault();
        this.navigate(link.href || link.dataset.href);
      }
    });
  }

  navigate(url) {
    const path = url.startsWith('http') ? new URL(url).pathname : url;
    window.history.pushState({}, '', path);
    this.render();
  }

  matchRoute(path) {
    for (const [pattern, loader] of Object.entries(routes)) {
      const paramNames = [];
      const regex = new RegExp('^' + pattern.replace(/:([^/]+)/g, (_, name) => {
        paramNames.push(name);
        return '([^/]+)';
      }) + '$');
      const match = path.match(regex);
      if (match) {
        const params = {};
        paramNames.forEach((n, i) => params[n] = match[i + 1]);
        return { loader, params };
      }
    }
    return null;
  }

  async render() {
    const path = window.location.pathname;
    const user = authStore.get('user');
    const isAuth = authStore.get('isAuth');

    if (protectedRoutes.some(r => path.startsWith(r)) && !isAuth) {
      return this.navigate('/login');
    }
    if (adminRoutes.some(r => path.startsWith(r)) && (!user?.roles?.includes('ADMINISTRADOR'))) {
      return this.navigate('/');
    }

    const match = this.matchRoute(path);
    if (!match) return this.navigate('/404');

    this.appEl.innerHTML = '<div class="loading"><div class="spinner"></div></div>';
    const mod = await match.loader();
    if (this.currentView?.destroy) this.currentView.destroy();
    this.currentView = new mod.default(this.appEl, match.params);
    await this.currentView.render();
  }
}