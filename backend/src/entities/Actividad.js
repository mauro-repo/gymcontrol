// src/entities/Actividad.js
export class Actividad {
  constructor(data = {}) {
    this.id_actividad     = data.id_actividad || null;
    this.nombre_actividad = data.nombre_actividad || '';
    this.descripcion      = data.descripcion || null;
    this.dias             = data.dias || null;
    this.horario          = data.horario || null;
    this.duracion         = data.duracion || null;
    this.sueldo_por_hora  = data.sueldo_por_hora || 0;
    this.precio_mensual   = data.precio_mensual || 0;
    this.imagen_url       = data.imagen_url || null;
    this.activa           = data.activa !== undefined ? data.activa : 1;
    this.profesores       = data.profesores || null;
    this.profesores_ids   = data.profesores_ids || null;
  }

  isActive() { return this.activa === 1 || this.activa === true; }
}