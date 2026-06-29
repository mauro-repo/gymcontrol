// components/gc-sidebar.js
import { bus } from '../core/events.js';
import { uiStore } from '../core/store.js';

class GcSidebar extends HTMLElement {
  connectedCallback() {
    this._open = false;
    this.render();
    bus.on('sidebar:toggle', () => { this._open = !this._open; this._update(); });
    bus.on('sidebar:close', () => { this._open = false; this._update(); });
  }

  render() {
    this.innerHTML = `
      <div class="gc-sidebar ${this._open ? 'gc-sidebar--open' : ''}" id="gc-sidebar">
        <div class="gc-sidebar__overlay" id="sidebar-overlay"></div>
        <nav class="gc-sidebar__nav" id="sidebar-nav">
          <div class="gc-sidebar__header">
            <span class="logo-text">GYM<span style="color:var(--color-primary)">CONTROL</span></span>
            <button class="gc-sidebar__close" id="sidebar-close">✕</button>
          </div>
          <div class="gc-sidebar__links" id="sidebar-links">
            <slot></slot>
          </div>
        </nav>
      </div>
      <style>
        .gc-sidebar { display: none; }
        @media (max-width: 768px) {
          .gc-sidebar { display: block; position: fixed; inset: 0; z-index: 1100; pointer-events: none; }
          .gc-sidebar--open { pointer-events: all; }
          .gc-sidebar__overlay {
            position: absolute; inset: 0;
            background: rgba(0,0,0,0.6);
            opacity: 0; transition: opacity 0.3s ease;
          }
          .gc-sidebar--open .gc-sidebar__overlay { opacity: 1; }
          .gc-sidebar__nav {
            position: absolute; left: 0; top: 0; bottom: 0;
            width: 280px; background: var(--color-header-bg);
            padding: 1.5rem; display: flex; flex-direction: column; gap: 1rem;
            transform: translateX(-100%); transition: transform 0.3s ease;
          }
          .gc-sidebar--open .gc-sidebar__nav { transform: translateX(0); }
          .gc-sidebar__header {
            display: flex; justify-content: space-between; align-items: center;
            padding-bottom: 1.5rem; border-bottom: 1px solid rgba(255,255,255,0.1);
          }
          .gc-sidebar__close {
            background: transparent; border: none; color: white; font-size: 1.25rem; cursor: pointer;
          }
        }
      </style>
    `;
    this.querySelector('#sidebar-overlay')?.addEventListener('click', () => bus.emit('sidebar:close'));
    this.querySelector('#sidebar-close')?.addEventListener('click', () => bus.emit('sidebar:close'));
  }

  _update() {
    const sidebar = this.querySelector('#gc-sidebar');
    if (sidebar) sidebar.classList.toggle('gc-sidebar--open', this._open);
  }
}

customElements.define('gc-sidebar', GcSidebar);