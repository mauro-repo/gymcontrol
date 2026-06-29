// views/not-found.js
export default class NotFoundView {
  constructor(el) { this.el = el; }
  render() {
    this.el.innerHTML = `
      <div class="container section" style="text-align:center;min-height:60vh;display:flex;flex-direction:column;align-items:center;justify-content:center">
        <div style="font-size:6rem;margin-bottom:1rem">404</div>
        <h1 style="font-size:2rem;font-weight:900;margin-bottom:1rem">Página no encontrada</h1>
        <p style="color:var(--color-text-muted);margin-bottom:2rem">La página que buscás no existe.</p>
        <a href="/" data-link class="btn btn-primary">VOLVER AL INICIO</a>
      </div>
    `;
  }
}