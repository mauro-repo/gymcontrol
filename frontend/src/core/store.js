// core/store.js
import { bus } from './events.js';

function createStore(initialState = {}) {
  let state = { ...initialState };
  return {
    get(key) { return state[key]; },
    getAll() { return { ...state }; },
    set(key, value) {
      state[key] = value;
      bus.emit('store:change', { key, value });
    },
    update(partial) {
      state = { ...state, ...partial };
      bus.emit('store:change', { partial });
    },
    clear() {
      state = {};
      bus.emit('store:change', {});
    }
  };
}

export const authStore = createStore({
  user: null,
  token: null,
  refreshToken: null,
  isAuth: false
});

export const cartStore = createStore({
  items: [],
  total: 0
});

export const uiStore = createStore({
  theme: localStorage.getItem('theme') || 'light',
  sidebarOpen: false,
  notifications: []
});