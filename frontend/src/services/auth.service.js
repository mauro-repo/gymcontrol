// services/auth.service.js
import { api } from './api.service.js';
import { authStore } from '../core/store.js';
import { bus } from '../core/events.js';

export class AuthService {
  async login(login, password) {
    const data = await api.post('/auth/login', { login, password });
    authStore.update({
      user: data.user,
      token: data.accessToken,
      refreshToken: data.refreshToken,
      isAuth: true
    });
    localStorage.setItem('gc_token', data.accessToken);
    localStorage.setItem('gc_refresh', data.refreshToken);
    localStorage.setItem('gc_user', JSON.stringify(data.user));
    bus.emit('auth:login', { user: data.user });
    return data;
  }

  async register(formData) {
    return api.post('/auth/register', formData);
  }

  logout() {
    const refreshToken = authStore.get('refreshToken');
    if (refreshToken) api.post('/auth/logout', { refreshToken }).catch(() => {});
    authStore.update({ user: null, token: null, refreshToken: null, isAuth: false });
    localStorage.removeItem('gc_token');
    localStorage.removeItem('gc_refresh');
    localStorage.removeItem('gc_user');
    bus.emit('auth:logout');
  }

  restoreSession() {
    const token = localStorage.getItem('gc_token');
    const refreshToken = localStorage.getItem('gc_refresh');
    const userStr = localStorage.getItem('gc_user');
    if (token && userStr) {
      authStore.update({
        token,
        refreshToken,
        user: JSON.parse(userStr),
        isAuth: true
      });
      return true;
    }
    return false;
  }
}

export const authService = new AuthService();