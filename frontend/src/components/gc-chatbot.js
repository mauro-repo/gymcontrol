// components/gc-chatbot.js
import { authStore } from '../core/store.js';
import { api } from '../services/api.service.js';

class GcChatbot extends HTMLElement {
  connectedCallback() {
    this._open = false;
    this._minimized = false;
    this.render();
  }

  render() {
    const isAuth = authStore.get('isAuth');
    if (!isAuth) { this.innerHTML = ''; return; }

    this.innerHTML = `
      <div id="chatbot-fab" style="position:fixed;bottom:2rem;right:2rem;z-index:8000">
        <button id="chatbot-toggle" style="
          width:60px;height:60px;border-radius:50%;
          background:var(--color-header-bg);color:var(--color-primary);
          border:2px solid var(--color-primary);font-size:1.75rem;
          cursor:pointer;box-shadow:0 4px 15px rgba(0,0,0,.3);
          display:flex;align-items:center;justify-content:center;transition:transform .2s;
        ">💪</button>
        <div id="chatbot-panel" style="
          display:none;position:absolute;bottom:70px;right:0;
          width:360px;height:520px;border-radius:16px;
          background:var(--color-bg-card);box-shadow:0 10px 40px rgba(0,0,0,.3);
          border:1px solid var(--color-border);overflow:hidden;
          flex-direction:column;transition:all .3s ease;
        ">
          <!-- Header -->
          <div style="background:var(--color-header-bg);color:white;padding:.75rem 1rem;display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid var(--color-primary)">
            <span style="font-weight:800;font-size:.95rem">💪 Gym IA — Asistente</span>
            <div style="display:flex;gap:.5rem">
              <button id="chatbot-minimize" style="background:transparent;border:none;color:white;cursor:pointer;font-size:1.2rem" title="Minimizar">−</button>
              <button id="chatbot-close" style="background:transparent;border:none;color:white;cursor:pointer;font-size:1.1rem" title="Cerrar">✕</button>
            </div>
          </div>
          <!-- Toolbar -->
          <div style="padding:.5rem 1rem;background:var(--color-bg-secondary);border-bottom:1px solid var(--color-border);display:flex;justify-content:flex-end">
            <button id="chatbot-clear" style="background:transparent;border:1px solid var(--color-border);border-radius:8px;padding:.25rem .75rem;font-size:.75rem;cursor:pointer;color:var(--color-text-muted)">🗑 Limpiar</button>
          </div>
          <!-- Messages -->
          <div id="chatbot-messages" style="flex:1;overflow-y:auto;padding:1rem;display:flex;flex-direction:column;gap:.75rem"></div>
          <!-- Input -->
          <div style="padding:.75rem;background:var(--color-bg-secondary);border-top:1px solid var(--color-border);display:flex;gap:.5rem">
            <input id="chatbot-input" type="text" placeholder="Escribí tu pregunta fitness..." class="form-control" style="flex:1;font-size:.85rem" />
            <button id="chatbot-send" style="background:var(--color-primary);color:var(--color-primary-text, #1a1a1a);border:none;border-radius:50%;width:36px;height:36px;cursor:pointer;font-size:1rem">➤</button>
          </div>
        </div>
      </div>
    `;

    this.querySelector('#chatbot-toggle').addEventListener('click', () => this._togglePanel());
    this.querySelector('#chatbot-close').addEventListener('click', () => this._closePanel());
    this.querySelector('#chatbot-minimize').addEventListener('click', () => this._minimizePanel());
    this.querySelector('#chatbot-clear').addEventListener('click', () => this._clearChat());
    this.querySelector('#chatbot-send').addEventListener('click', () => this._sendMessage());
    this.querySelector('#chatbot-input').addEventListener('keypress', e => { if (e.key === 'Enter') this._sendMessage(); });

    this._loadHistorial();
  }

  async _loadHistorial() {
    try {
      const data = await api.get('/chat/historial');
      if (!data?.length) {
        this._addMessage('💪 ¡Hola! Soy tu asistente de GymControl. ¿En qué te puedo ayudar hoy?', 'bot');
        return;
      }
      data.forEach(m => this._addMessage(m.contenido, m.rol === 'user' ? 'user' : 'bot'));
    } catch {
      this._addMessage('💪 ¡Hola! Soy tu asistente de GymControl. ¿En qué te puedo ayudar hoy?', 'bot');
    }
  }

  async _sendMessage() {
    const input = this.querySelector('#chatbot-input');
    const texto = input.value.trim();
    if (!texto) return;
    input.value = '';
    this._addMessage(texto, 'user');
    const typing = this._addTyping();
    try {
      const data = await api.post('/chat', { mensaje: texto });
      typing.remove();
      this._addMessage(data?.respuesta || '⚠️ Sin respuesta', 'bot');
    } catch {
      typing.remove();
      this._addMessage('⚠️ Error al conectar con la IA', 'bot');
    }
  }

  _addMessage(texto, tipo) {
    const container = this.querySelector('#chatbot-messages');
    if (!container) return;
    const div = document.createElement('div');
    div.style.cssText = `max-width:80%;padding:.6rem .9rem;border-radius:12px;font-size:.85rem;line-height:1.5;word-wrap:break-word;${tipo === 'user'
      ? 'background:var(--color-primary);color:var(--color-primary-text,#1a1a1a);align-self:flex-end;border-bottom-right-radius:4px;'
      : 'background:var(--color-bg-secondary);color:var(--color-text);align-self:flex-start;border-bottom-left-radius:4px;border:1px solid var(--color-border);'
    }`;
    div.innerHTML = texto.replace(/\n/g, '<br>');
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return div;
  }

  _addTyping() {
    const container = this.querySelector('#chatbot-messages');
    const div = document.createElement('div');
    div.style.cssText = 'background:var(--color-bg-secondary);border:1px solid var(--color-border);border-radius:12px;border-bottom-left-radius:4px;padding:.6rem .9rem;align-self:flex-start;';
    div.innerHTML = '<span style="display:flex;gap:4px"><span style="animation:blink 1.4s infinite">●</span><span style="animation:blink 1.4s .2s infinite">●</span><span style="animation:blink 1.4s .4s infinite">●</span></span>';
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return div;
  }

  async _clearChat() {
    try {
      await api.delete('/chat/historial');
    } catch {}
    const container = this.querySelector('#chatbot-messages');
    container.innerHTML = '';
    this._addMessage('💪 Chat limpiado. ¿En qué te puedo ayudar?', 'bot');
  }

  _togglePanel() {
    const panel = this.querySelector('#chatbot-panel');
    const isVisible = panel.style.display !== 'none';
    panel.style.display = isVisible ? 'none' : 'flex';
  }

  _closePanel() {
    const panel = this.querySelector('#chatbot-panel');
    panel.style.display = 'none';
  }

  _minimizePanel() {
    const panel = this.querySelector('#chatbot-panel');
    const messages = this.querySelector('#chatbot-messages');
    const input = panel.querySelector('[style*="padding:.75rem"]');
    const toolbar = panel.querySelector('[style*="padding:.5rem 1rem"]');
    if (panel.style.height === '40px') {
      panel.style.height = '520px';
      if (messages) messages.style.display = 'flex';
      if (input) input.style.display = 'flex';
      if (toolbar) toolbar.style.display = 'flex';
    } else {
      panel.style.height = '40px';
      if (messages) messages.style.display = 'none';
      if (input) input.style.display = 'none';
      if (toolbar) toolbar.style.display = 'none';
    }
  }
}

customElements.define('gc-chatbot', GcChatbot);

// Agregar estilos de animación
const style = document.createElement('style');
style.textContent = `@keyframes blink { 0%{opacity:.2} 20%{opacity:1} 100%{opacity:.2} }`;
document.head.appendChild(style);