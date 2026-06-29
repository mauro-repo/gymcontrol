// main.js — REEMPLAZAR COMPLETO
import { Router } from './core/router.js';
import { authService } from './services/auth.service.js';
import { uiStore, authStore } from './core/store.js';
import { bus } from './core/events.js';
import './components/gc-header.js';
import './components/gc-footer.js';
import './components/gc-toast.js';
import './components/gc-chatbot.js';
import { io } from 'socket.io-client';

authService.restoreSession();

const savedTheme = localStorage.getItem('theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
uiStore.set('theme', savedTheme);

// Socket.io
const socket = io(import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000');
socket.on('tienda:estado', (data) => bus.emit('tienda:changed', data));

bus.on('auth:expired', () => { authService.logout(); router.navigate('/login'); });

const appDiv = document.getElementById('app');
appDiv.innerHTML = `
  <gc-header></gc-header>
  <main id="main-content" style="flex:1; padding-top: var(--header-height);"></main>
  <gc-footer></gc-footer>
  <gc-chatbot></gc-chatbot>
`;

const mainContent = document.getElementById('main-content');
const router = new Router(mainContent);
window.router = router;
router.render();