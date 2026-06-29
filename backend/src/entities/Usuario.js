// src/entities/Usuario.js
export class Usuario {
  constructor(data = {}) {
    this.id_usuario       = data.id_usuario || null;
    this.nombre           = data.nombre || '';
    this.apellido         = data.apellido || '';
    this.cuit_dni         = data.cuit_dni || '';
    this.genero           = data.genero || null;
    this.email            = data.email || null;
    this.telefono         = data.telefono || null;
    this.domicilio        = data.domicilio || null;
    this.foto             = data.foto || null;
    this.login            = data.login || '';
    this.password         = data.password || '';
    this.estado           = data.estado || 'PENDIENTE';
    this.fecha_registro   = data.fecha_registro || new Date();
    this.roles            = data.roles || [];
  }

  toSafeJSON() {
    const obj = { ...this };
    delete obj.password;
    return obj;
  }

  isActive()  { return this.estado === 'ACTIVO'; }
  isPending() { return this.estado === 'PENDIENTE'; }
  hasRole(rol) { return this.roles.includes(rol); }
}