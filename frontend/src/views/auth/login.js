// views/auth/login.js
import { authService } from '../../services/auth.service.js';

export default class LoginView {
  constructor(el) { this.el = el; }

  render() {
    this.el.innerHTML = `
      <div class="auth-page">
        <div class="auth-card card">
          <div class="auth-card__header">
            <h1>GYMCONTROL</h1>
            <p>Ingresá a tu cuenta</p>
          </div>
          <form id="login-form" class="auth-form">
            <div class="form-group">
              <label>Usuario</label>
              <input type="text" name="login" class="form-control" placeholder="Tu usuario" required />
            </div>
            <div class="form-group">
              <label>Contraseña</label>
              <input type="password" name="password" class="form-control" placeholder="Tu contraseña" required />
            </div>
            <div id="error-msg" style="color:var(--color-danger);font-size:0.875rem;margin-bottom:1rem;display:none"></div>
            <button type="submit" class="btn btn-primary" style="width:100%" id="submit-btn">INGRESAR</button>
          </form>
          <p style="text-align:center;margin-top:1.5rem;color:var(--color-text-muted)">
            ¿No tenés cuenta? <a href="/signup" data-link style="color:var(--color-primary);font-weight:600">Registrate</a>
          </p>
        </div>
      </div>
    `;

    this.el.querySelector('#login-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const btn = this.el.querySelector('#submit-btn');
      const errEl = this.el.querySelector('#error-msg');
      btn.disabled = true;
      btn.textContent = 'Ingresando...';
      errEl.style.display = 'none';
      try {
        await authService.login(fd.get('login'), fd.get('password'));
        window.router.navigate('/perfil');
      } catch (err) {
        errEl.textContent = err.message;
        errEl.style.display = 'block';
        btn.disabled = false;
        btn.textContent = 'INGRESAR';
      }
    });
  }
}