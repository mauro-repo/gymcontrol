// src/entities/Asistencia.js
export class Asistencia {
  constructor(data = {}) {
    this.id_asistencia  = data.id_asistencia || null;
    this.usuario_id     = data.usuario_id || null;
    this.actividad_id   = data.actividad_id || null;
    this.hora_entrada   = data.hora_entrada || null;
    this.hora_salida    = data.hora_salida || null;
    this.estado         = data.estado || 'PENDIENTE';     // PENDIENTE | ADMITIDA | DENEGADA
    this.estado_salida  = data.estado_salida || null;     // PENDIENTE | REGISTRADA | RECHAZADA
    this.horas          = data.horas || null;
    this.observacion    = data.observacion || null;
    this.fecha_solicitud = data.fecha_solicitud || new Date();
  }

  isPending()     { return this.estado === 'PENDIENTE'; }
  isAdmitted()    { return this.estado === 'ADMITIDA'; }
  hasPendingExit(){ return this.estado_salida === 'PENDIENTE'; }
}