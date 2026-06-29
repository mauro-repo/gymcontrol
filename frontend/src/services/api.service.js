// services/api.service.js
import { authStore } from '../core/store.js';
import { bus } from '../core/events.js';

const BASE = '/api';

// Resuelve rutas relativas de imágenes (/uploads/...) contra el backend
export const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

export function resolveFoto(path) {
  if (!path) return '';
  if (/^https?:\/\//i.test(path)) return path;
  return `${BACKEND_URL}${path}`;
}

class ApiService {
  async request(method, endpoint, body = null, isFormData = false) {
    const token = authStore.get('token');
    const headers = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (!isFormData && body) headers['Content-Type'] = 'application/json';

    const opts = { method, headers };
    if (body) opts.body = isFormData ? body : JSON.stringify(body);

    let res = await fetch(`${BASE}${endpoint}`, opts);

    if (res.status === 401 && token) {
      const refreshed = await this._tryRefresh();
      if (refreshed) {
        headers['Authorization'] = `Bearer ${authStore.get('token')}`;
        res = await fetch(`${BASE}${endpoint}`, { ...opts, headers });
      } else {
        bus.emit('auth:expired');
        return null;
      }
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || 'Error en la petición');
    return data.data ?? data;
  }

  async _tryRefresh() {
    const refreshToken = authStore.get('refreshToken');
    if (!refreshToken) return false;
    try {
      const res = await fetch(`${BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });
      if (!res.ok) return false;
      const data = await res.json();
      authStore.set('token', data.data?.accessToken || data.accessToken);
      return true;
    } catch { return false; }
  }

  get(url) { return this.request('GET', url); }
  post(url, body, fd = false) { return this.request('POST', url, body, fd); }
  put(url, body, fd = false) { return this.request('PUT', url, body, fd); }
  delete(url) { return this.request('DELETE', url); }
}

export const api = new ApiService();