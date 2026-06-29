// views/admin/tienda.js
import { api, resolveFoto } from '../../services/api.service.js';
import { showToast } from '../../components/gc-toast.js';

export default class AdminTiendaView {
  constructor(el) { this.el = el; }

  async render() {
    this.el.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
    this._tab = 'productos';
    await this._load();
  }

  async _load() {
    let cats = [], prods = [], subs = [], estadoData = {};
    try {
      [cats, prods, subs, estadoData] = await Promise.all([
        api.get('/tienda/categorias'),
        api.get('/tienda/productos'),
        api.get('/tienda/subcategorias'),
        api.get('/tienda/estado')
      ]);
      cats = cats || []; prods = prods || []; subs = subs || [];
    } catch {}
    const tiendaActiva = estadoData?.activa !== false;

    this.el.innerHTML = `
      <div class="admin-layout">
        ${this._sidebar()}
        <div class="admin-content">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.5rem;flex-wrap:wrap;gap:1rem">
            <h1 style="font-size:1.75rem;font-weight:900">Gestión de Tienda</h1>
            <label style="display:flex;align-items:center;gap:.75rem;cursor:pointer">
              <span style="font-weight:600">Tienda ${tiendaActiva ? 'ACTIVA' : 'INACTIVA'}</span>
              <input type="checkbox" id="toggle-tienda" ${tiendaActiva ? 'checked' : ''} style="width:20px;height:20px" />
            </label>
          </div>
          <div class="perfil-tabs" style="margin-bottom:1.5rem">
            <button class="perfil-tab ${this._tab === 'productos' ? 'active' : ''}" data-tab="productos">Productos</button>
            <button class="perfil-tab ${this._tab === 'categorias' ? 'active' : ''}" data-tab="categorias">Categorías</button>
            <button class="perfil-tab ${this._tab === 'subcategorias' ? 'active' : ''}" data-tab="subcategorias">Subcategorías</button>
          </div>
          <div id="tienda-tab-content">
            ${this._tab === 'productos' ? this._renderProductos(prods, cats, subs) : 
              this._tab === 'categorias' ? this._renderCategorias(cats) : 
              this._renderSubcategorias(subs, cats)}
          </div>
        </div>
      </div>
    `;

    this.el.querySelector('#toggle-tienda')?.addEventListener('change', async (e) => {
      try {
        await api.put('/tienda/estado', { activa: e.target.checked });
        showToast(`Tienda ${e.target.checked ? 'activada' : 'desactivada'} ✅`, 'success');
      } catch (err) { showToast(err.message, 'error'); }
    });
    this.el.querySelectorAll('.perfil-tab').forEach(btn => {
      btn.addEventListener('click', () => { this._tab = btn.dataset.tab; this._load(); });
    });
    this._bindTiendaActions(cats, prods, subs);
  }

  _renderProductos(prods, cats, subs) {
    return `
      <button class="btn btn-primary" style="margin-bottom:1rem" id="btn-new-prod">+ NUEVO PRODUCTO</button>
      <div style="overflow-x:auto">
        <table style="width:100%;border-collapse:collapse;font-size:.875rem">
          <thead><tr style="background:var(--color-bg-secondary)">
            <th style="padding:.75rem;text-align:left">Producto</th>
            <th style="padding:.75rem;text-align:left">Categoría</th>
            <th style="padding:.75rem;text-align:left">Subcategoría</th>
            <th style="padding:.75rem;text-align:left">Precio</th>
            <th style="padding:.75rem;text-align:left">Stock</th>
            <th style="padding:.75rem;text-align:left">Acciones</th>
          </tr></thead>
          <tbody>
            ${prods.map(p => {
              const cat = cats.find(c => c.id_categoria === p.id_categoria);
              const sub = subs.find(s => s.id_subcategoria === p.id_subcategoria);
              return `
              <tr style="border-bottom:1px solid var(--color-border)">
                <td style="padding:.75rem"><div style="font-weight:700">${p.nombre}</div><div style="font-size:.75rem;color:var(--color-text-muted)">${p.marca || ''}</div></td>
                <td style="padding:.75rem">${cat?.nombre || '—'}</td>
                <td style="padding:.75rem">${sub?.nombre || '—'}</td>
                <td style="padding:.75rem;font-weight:700">$${Number(p.precio).toLocaleString('es-AR')}</td>
                <td style="padding:.75rem"><span class="badge ${p.stock > 0 ? 'badge-success' : 'badge-danger'}">${p.stock}</span></td>
                <td style="padding:.75rem">
                  <div style="display:flex;gap:.5rem">
                    <button class="btn btn-outline" style="padding:.25rem .75rem;font-size:.75rem" data-action="edit-prod" data-id="${p.id_producto}">Editar</button>
                    <button class="btn" style="background:var(--color-danger);color:white;padding:.25rem .75rem;font-size:.75rem" data-action="del-prod" data-id="${p.id_producto}">Eliminar</button>
                  </div>
                </td>
              </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  _renderCategorias(cats) {
    return `
      <button class="btn btn-primary" style="margin-bottom:1rem" id="btn-new-cat">+ NUEVA CATEGORÍA</button>
      <div class="grid grid-3">
        ${cats.map(c => `
          <div class="card" style="overflow:hidden">
            ${c.imagen_url
              ? `<img src="${resolveFoto(c.imagen_url)}" style="width:100%;height:140px;object-fit:cover" />`
              : `<div style="width:100%;height:140px;background:linear-gradient(135deg,#1a1a1a,#333);display:flex;align-items:center;justify-content:center;font-size:2.5rem">🛍️</div>`
            }
            <div style="padding:1.25rem">
              <h3 style="font-weight:700;margin-bottom:.5rem">${c.nombre}</h3>
              <p style="font-size:.875rem;color:var(--color-text-muted);margin-bottom:1rem">${c.descripcion || ''}</p>
              <span class="badge ${c.activa ? 'badge-success' : 'badge-danger'}">${c.activa ? 'Activa' : 'Inactiva'}</span>
              <div style="display:flex;gap:.5rem;margin-top:1rem">
                <button class="btn btn-outline" style="flex:1;padding:.375rem;font-size:.75rem" data-action="edit-cat" data-id="${c.id_categoria}" data-nombre="${c.nombre}" data-desc="${c.descripcion || ''}" data-imagen="${c.imagen_url || ''}">Editar</button>
                <button class="btn" style="background:var(--color-danger);color:white;flex:1;padding:.375rem;font-size:.75rem" data-action="del-cat" data-id="${c.id_categoria}">Eliminar</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  // ✅ NUEVO: Render de Subcategorías
  _renderSubcategorias(subs, cats) {
    return `
      <button class="btn btn-primary" style="margin-bottom:1rem" id="btn-new-sub">+ NUEVA SUBCATEGORÍA</button>
      <div class="grid grid-3">
        ${subs.length ? subs.map(s => {
          const cat = cats.find(c => c.id_categoria === s.id_categoria);
          return `
            <div class="card" style="padding:1.25rem">
              <h3 style="font-weight:700;margin-bottom:.5rem">${s.nombre}</h3>
              <p style="font-size:.875rem;color:var(--color-text-muted);margin-bottom:.75rem">${s.descripcion || ''}</p>
              <div style="margin-bottom:1rem">
                <span style="font-size:.75rem;color:var(--color-text-muted);text-transform:uppercase;letter-spacing:.05em">Categoría:</span>
                <div style="margin-top:.25rem">
                  <span class="badge badge-info">${cat?.nombre || 'Sin categoría'}</span>
                </div>
              </div>
              <span class="badge ${s.activa ? 'badge-success' : 'badge-danger'}">${s.activa ? 'Activa' : 'Inactiva'}</span>
              <div style="display:flex;gap:.5rem;margin-top:1rem">
                <button class="btn btn-outline" style="flex:1;padding:.375rem;font-size:.75rem" data-action="edit-sub" data-id="${s.id_subcategoria}" data-nombre="${s.nombre}" data-desc="${s.descripcion || ''}" data-cat="${s.id_categoria}">Editar</button>
                <button class="btn" style="background:var(--color-danger);color:white;flex:1;padding:.375rem;font-size:.75rem" data-action="del-sub" data-id="${s.id_subcategoria}">Eliminar</button>
              </div>
            </div>
          `;
        }).join('') : '<p style="color:var(--color-text-muted);grid-column:1/-1;text-align:center;padding:2rem">No hay subcategorías creadas aún.</p>'}
      </div>
    `;
  }

  _bindTiendaActions(cats, prods, subs) {
    this.el.querySelector('#btn-new-prod')?.addEventListener('click', () => this._productoModal(null, cats, subs));
    this.el.querySelector('#btn-new-cat')?.addEventListener('click', () => this._categoriaModal(null));
    this.el.querySelector('#btn-new-sub')?.addEventListener('click', () => this._subcategoriaModal(null, cats));
    this.el.querySelectorAll('[data-action]').forEach(btn => {
      btn.addEventListener('click', async () => {
        const { action, id } = btn.dataset;
        if (action === 'edit-prod') { const p = prods.find(x => String(x.id_producto) === id); this._productoModal(p, cats, subs); }
        else if (action === 'del-prod') {
          if (!confirm('¿Eliminar producto?')) return;
          try { await api.delete(`/tienda/productos/${id}`); showToast('Eliminado ✅', 'success'); this._load(); } catch (e) { showToast(e.message, 'error'); }
        }
        else if (action === 'edit-cat') {
		  this._categoriaModal({
			id_categoria: id,
			nombre: btn.dataset.nombre,
			descripcion: btn.dataset.desc,
			imagen_url: btn.dataset.imagen
		  });
		}
        else if (action === 'del-cat') {
          if (!confirm('¿Eliminar categoría?')) return;
          try { await api.delete(`/tienda/categorias/${id}`); showToast('Eliminado ✅', 'success'); this._load(); } catch (e) { showToast(e.message, 'error'); }
        }
        else if (action === 'edit-sub') {
          this._subcategoriaModal({
            id_subcategoria: id,
            nombre: btn.dataset.nombre,
            descripcion: btn.dataset.desc,
            id_categoria: btn.dataset.cat
          }, cats);
        }
        else if (action === 'del-sub') {
          if (!confirm('¿Eliminar subcategoría?')) return;
          try { await api.delete(`/tienda/subcategorias/${id}`); showToast('Eliminado ✅', 'success'); this._load(); } catch (e) { showToast(e.message, 'error'); }
        }
      });
    });
  }

  _productoModal(prod, cats, subs) {
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center;overflow-y:auto';
    
    // Filtrar subcategorías según la categoría seleccionada (si hay una)
    const catInicial = prod?.id_categoria || '';
    const subsFiltradas = catInicial ? subs.filter(s => String(s.id_categoria) === String(catInicial)) : subs;
    
    modal.innerHTML = `
      <div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;width:560px;max-width:95vw;margin:2rem auto">
        <h2 style="font-weight:800;margin-bottom:1.5rem">${prod ? 'Editar' : 'Nuevo'} Producto</h2>
        <form id="prod-form">
          <div class="grid grid-2">
            <div class="form-group" style="grid-column:1/-1"><label>Nombre *</label><input type="text" name="nombre" class="form-control" value="${prod?.nombre || ''}" required /></div>
            <div class="form-group"><label>Precio *</label><input type="number" name="precio" class="form-control" value="${prod?.precio || ''}" required /></div>
            <div class="form-group"><label>Stock</label><input type="number" name="stock" class="form-control" value="${prod?.stock || 0}" /></div>
            <div class="form-group"><label>Marca</label><input type="text" name="marca" class="form-control" value="${prod?.marca || ''}" /></div>
            <div class="form-group">
              <label>Categoría</label>
              <select name="id_categoria" id="prod-categoria" class="form-control">
                <option value="">Sin categoría</option>
                ${cats.map(c => `<option value="${c.id_categoria}" ${prod?.id_categoria == c.id_categoria ? 'selected' : ''}>${c.nombre}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label>Subcategoría</label>
              <select name="id_subcategoria" id="prod-subcategoria" class="form-control">
                <option value="">Sin subcategoría</option>
                ${subsFiltradas.map(s => `<option value="${s.id_subcategoria}" ${prod?.id_subcategoria == s.id_subcategoria ? 'selected' : ''}>${s.nombre}</option>`).join('')}
              </select>
            </div>
            <div class="form-group" style="grid-column:1/-1"><label>Descripción</label><textarea name="descripcion" class="form-control" rows="3">${prod?.descripcion || ''}</textarea></div>
            <div class="form-group" style="grid-column:1/-1">
			  <label>Imagen</label>
			  ${prod?.imagen_url ? `<img src="${resolveFoto(prod.imagen_url)}" style="width:120px;height:90px;object-fit:cover;border-radius:8px;margin-bottom:.5rem;display:block" />` : ''}
			  <input type="file" name="imagen" class="form-control" accept=".jpg,.jpeg,.png" />
			  <small style="color:var(--color-text-muted);font-size:.75rem">JPG, JPEG o PNG. Máximo 2MB.${prod?.imagen_url ? ' Dejá vacío para mantener la imagen actual.' : ''}</small>
			</div>
          </div>
          <div style="display:flex;gap:1rem;margin-top:1rem">
            <button type="submit" class="btn btn-primary" style="flex:1">GUARDAR</button>
            <button type="button" id="cancel-prod" class="btn btn-outline" style="flex:1">CANCELAR</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#cancel-prod').addEventListener('click', () => modal.remove());
    
    // ✅ Filtrar subcategorías dinámicamente al cambiar categoría
    const catSelect = modal.querySelector('#prod-categoria');
    const subSelect = modal.querySelector('#prod-subcategoria');
    catSelect.addEventListener('change', () => {
      const catId = catSelect.value;
      const subsFiltradas = catId ? subs.filter(s => String(s.id_categoria) === String(catId)) : subs;
      subSelect.innerHTML = `
        <option value="">Sin subcategoría</option>
        ${subsFiltradas.map(s => `<option value="${s.id_subcategoria}">${s.nombre}</option>`).join('')}
      `;
    });
    
    modal.querySelector('#prod-form').addEventListener('submit', async (e) => {
	  e.preventDefault();
	  const fd = new FormData(e.target);
	  try {
		if (prod) await api.put(`/tienda/productos/${prod.id_producto}`, fd, true);
		else await api.post('/tienda/productos', fd, true);
		showToast('Producto guardado ✅', 'success');
		modal.remove();
		this._load();
	  } catch (err) { showToast(err.message, 'error'); }
	});
  }

  _categoriaModal(cat) {
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center';
    modal.innerHTML = `
      <div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;width:400px;max-width:95vw">
        <h2 style="font-weight:800;margin-bottom:1.5rem">${cat ? 'Editar' : 'Nueva'} Categoría</h2>
        <form id="cat-form">
          <div class="form-group"><label>Nombre *</label><input type="text" name="nombre" class="form-control" value="${cat?.nombre || ''}" required /></div>
          <div class="form-group"><label>Descripción</label><textarea name="descripcion" class="form-control" rows="3">${cat?.descripcion || ''}</textarea></div>
          <div class="form-group">
            <label>Imagen</label>
            ${cat?.imagen_url ? `<img src="${resolveFoto(cat.imagen_url)}" style="width:120px;height:80px;object-fit:cover;border-radius:8px;margin-bottom:.5rem;display:block" />` : ''}
            <input type="file" name="imagen" class="form-control" accept=".jpg,.jpeg,.png" />
            <small style="color:var(--color-text-muted);font-size:.75rem">JPG, JPEG o PNG. Máximo 2MB.${cat?.imagen_url ? ' Dejá vacío para mantener la imagen actual.' : ''}</small>
          </div>
          <div style="display:flex;gap:1rem;margin-top:1rem">
            <button type="submit" class="btn btn-primary" style="flex:1">GUARDAR</button>
            <button type="button" id="cancel-cat" class="btn btn-outline" style="flex:1">CANCELAR</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#cancel-cat').addEventListener('click', () => modal.remove());
    modal.querySelector('#cat-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        if (cat) await api.put(`/tienda/categorias/${cat.id_categoria}`, fd, true);
        else await api.post('/tienda/categorias', fd, true);
        showToast('Categoría guardada ✅', 'success');
        modal.remove();
        this._load();
      } catch (err) { showToast(err.message, 'error'); }
    });
  }

  // ✅ NUEVO: Modal para Subcategorías
  _subcategoriaModal(sub, cats) {
    const modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:9999;display:flex;align-items:center;justify-content:center';
    modal.innerHTML = `
      <div style="background:var(--color-bg-card);border-radius:16px;padding:2rem;width:450px;max-width:95vw">
        <h2 style="font-weight:800;margin-bottom:1.5rem">${sub ? 'Editar' : 'Nueva'} Subcategoría</h2>
        <form id="sub-form">
          <div class="form-group">
            <label>Categoría a la que pertenece *</label>
            <select name="id_categoria" class="form-control" required>
              <option value="">Seleccionar categoría...</option>
              ${cats.map(c => `<option value="${c.id_categoria}" ${sub?.id_categoria == c.id_categoria ? 'selected' : ''}>${c.nombre}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label>Nombre *</label>
            <input type="text" name="nombre" class="form-control" value="${sub?.nombre || ''}" required />
          </div>
          <div class="form-group">
            <label>Descripción</label>
            <textarea name="descripcion" class="form-control" rows="3">${sub?.descripcion || ''}</textarea>
          </div>
          <div style="display:flex;gap:1rem;margin-top:1rem">
            <button type="submit" class="btn btn-primary" style="flex:1">GUARDAR</button>
            <button type="button" id="cancel-sub" class="btn btn-outline" style="flex:1">CANCELAR</button>
          </div>
        </form>
      </div>
    `;
    document.body.appendChild(modal);
    modal.querySelector('#cancel-sub').addEventListener('click', () => modal.remove());
    modal.querySelector('#sub-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const body = Object.fromEntries(fd.entries());
      try {
        if (sub) await api.put(`/tienda/subcategorias/${sub.id_subcategoria}`, body);
        else await api.post('/tienda/subcategorias', body);
        showToast('Subcategoría guardada ✅', 'success');
        modal.remove();
        this._load();
      } catch (err) { showToast(err.message, 'error'); }
    });
  }

  _sidebar() {
    const paths = ['/admin', '/admin/usuarios', '/admin/actividades', '/admin/staff', '/admin/asistencias', '/admin/tienda', '/admin/pedidos', '/admin/config'];
    const labels = ['📊 Dashboard', '👥 Usuarios', '🏃 Actividades', '👨‍🏫 Staff', '✅ Asistencias', '🛒 Tienda', '📦 Pedidos', '⚙️ Config'];
    return `<aside class="admin-sidebar"><h3>Panel Admin</h3>${paths.map((p, i) => `<a href="${p}" data-link class="admin-nav-link ${window.location.pathname === p ? 'active' : ''}">${labels[i]}</a>`).join('')}</aside>`;
  }
}