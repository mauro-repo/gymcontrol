// views/auth/signup.js
import { api } from '../../services/api.service.js';

export default class SignupView {
  constructor(el) { this.el = el; }

  render() {
    this.el.innerHTML = `
      <div class="auth-page">
        <div class="auth-card auth-card--wide card">
          <div class="auth-card__header">
            <h1>GYMCONTROL</h1>
            <p>Creá tu cuenta</p>
          </div>
          <form id="signup-form" class="auth-form">
            <div class="grid grid-2">
              <div class="form-group">
                <label>Nombre *</label>
                <input type="text" name="nombre" class="form-control" required />
              </div>
              <div class="form-group">
                <label>Apellido *</label>
                <input type="text" name="apellido" class="form-control" required />
              </div>
              <div class="form-group">
                <label>CUIT / DNI *</label>
				<input type="text" name="cuit_dni" class="form-control" required inputmode="numeric" pattern="[0-9]+" oninput="this.value=this.value.replace(/[^0-9]/g,'')" />
              </div>
              <div class="form-group">
                <label>Género</label>
                <select name="genero" class="form-control">
                  <option value="">Seleccionar</option>
                  <option>Masculino</option>
                  <option>Femenino</option>
                  <option>No binario</option>
                  <option>Prefiero no decir</option>
                </select>
              </div>
              <div class="form-group">
                <label>Email</label>
                <input type="email" name="email" class="form-control" required />
              </div>
              <div class="form-group">
                <label>Teléfono</label>
                <input type="tel" name="telefono" class="form-control" />
              </div>
              <div class="form-group" style="grid-column:1/-1">
                <label>Domicilio</label>
                <input type="text" name="domicilio" class="form-control" />
              </div>
              <div class="form-group">
                <label>Usuario (login) *</label>
                <input type="text" name="login" class="form-control" required />
              </div>
              <div class="form-group"></div>
              <div class="form-group">
                <label>Contraseña *</label>
                <input type="password" name="password" class="form-control" required />
              </div>
              <div class="form-group">
                <label>Confirmar Contraseña *</label>
                <input type="password" name="confirmPassword" class="form-control" required />
              </div>
            </div>
            <div id="error-msg" style="color:var(--color-danger);font-size:0.875rem;margin-bottom:1rem;display:none"></div>
            <div id="success-msg" style="color:var(--color-success);font-size:0.875rem;margin-bottom:1rem;display:none"></div>
            <button type="submit" class="btn btn-primary" style="width:100%" id="submit-btn">REGISTRARSE</button>
          </form>
          <p style="text-align:center;margin-top:1.5rem;color:var(--color-text-muted)">
            ¿Ya tenés cuenta? <a href="/login" data-link style="color:var(--color-primary);font-weight:600">Ingresar</a>
          </p>
        </div>
      </div>
    `;

    this.el.querySelector('#signup-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const body = Object.fromEntries(fd.entries());
      const btn = this.el.querySelector('#submit-btn');
      const errEl = this.el.querySelector('#error-msg');
      const sucEl = this.el.querySelector('#success-msg');
      btn.disabled = true;
      errEl.style.display = 'none';
      sucEl.style.display = 'none';
	  const emailVal = body.email;
	  if (emailVal && !emailVal.includes('@')) {
	    errEl.textContent = 'El email ingresado no es correcto (debe contener @)';
        errEl.style.display = 'block';
        btn.disabled = false;
        btn.textContent = 'REGISTRARSE';
        return;
      }
      try {
        await api.post('/auth/register', body);
        sucEl.textContent = 'Registro exitoso. Aguardá aprobación del administrador.';
        sucEl.style.display = 'block';
        e.target.reset();
      } catch (err) {
        errEl.textContent = err.message;
        errEl.style.display = 'block';
      } finally {
        btn.disabled = false;
        btn.textContent = 'REGISTRARSE';
      }
    });
  }
}