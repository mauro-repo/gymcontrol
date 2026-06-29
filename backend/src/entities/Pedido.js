// src/entities/Pedido.js
export class Pedido {
  constructor(data = {}) {
    this.id_pedido        = data.id_pedido || null;
    this.id_usuario       = data.id_usuario || null;
    this.fecha_pedido     = data.fecha_pedido || new Date();
    this.total            = data.total || 0;
    this.estado           = data.estado || 'Pendiente'; // Pendiente|Aprobado|Rechazado|Enviado|Cancelado
    this.metodo_pago      = data.metodo_pago || null;
    this.nombre_comprador = data.nombre_comprador || null;
    this.email_comprador  = data.email_comprador || null;
    this.items            = data.items || [];
  }

  isPending()   { return this.estado === 'Pendiente'; }
  isApproved()  { return this.estado === 'Aprobado'; }
}