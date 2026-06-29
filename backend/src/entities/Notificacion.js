// src/entities/Notificacion.js
export class Notificacion {
  constructor(data = {}) {
    this.id_notificacion = data.id_notificacion || null;
    this.id_usuario      = data.id_usuario || null;
    this.mensaje         = data.mensaje || '';
    this.tipo            = data.tipo || 'INFO'; // INFO | ASISTENCIA | COMPRA
    this.leida           = data.leida || 0;
    this.fecha           = data.fecha || new Date();
  }

  isUnread() { return this.leida === 0 || this.leida === false; }
}