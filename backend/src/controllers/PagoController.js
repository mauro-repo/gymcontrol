// src/controllers/PagoController.js
import { MercadoPagoConfig, Preference, Payment } from 'mercadopago';
import { ResponseUtils } from '../utils/response.utils.js';
import db from '../config/database.js';

const client = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN
});

export class PagoController {
  // Devuelve la Public Key para el frontend
  getPublicKey(req, res) {
    return ResponseUtils.success(res, { publicKey: process.env.MP_PUBLIC_KEY });
  }

  // Crear preferencia para compras de la TIENDA
  async crearPreferencia(req, res) {
    try {
      const { items, nombre_comprador, email_comprador, metodo_pago } = req.body;
      
      const preference = new Preference(client);
      const result = await preference.create({
        body: {
          items: items.map(i => ({
            id: String(i.id_producto),
            title: i.nombre,
            quantity: i.cantidad,
            unit_price: Number(i.precio_unitario),
            currency_id: 'ARS'
          })),
          payer: { name: nombre_comprador, email: email_comprador },
          back_urls: {
            success: `${process.env.FRONTEND_URL}/perfil?status=success`,
            failure: `${process.env.FRONTEND_URL}/perfil?status=failure`,
            pending: `${process.env.FRONTEND_URL}/perfil?status=pending`
          },
          // auto_return: 'approved',  // ❌ requiere back_urls públicas (no localhost) — comentado para dev local
          notification_url: `${process.env.BACKEND_URL || 'http://localhost:3000'}/api/pagos/webhook`,
          metadata: { 
            tipo: 'tienda', 
            userId: req.user?.id, 
            items: JSON.stringify(items), 
            nombre_comprador, 
            email_comprador 
          }
        }
      });
      
      return ResponseUtils.success(res, { 
        id: result.id, 
        init_point: result.init_point, 
        sandbox_init_point: result.sandbox_init_point 
      });
    } catch (e) { 
      return ResponseUtils.error(res, e.message); 
    }
  }

  // Crear preferencia para pago de ACTIVIDADES (mensualidades)
  async crearPreferenciaActividad(req, res) {
    try {
        const { id_actividad } = req.body;
        const userId = req.user.id;
        
        // Validar rol CLIENTE
        if (!req.user.roles?.includes('CLIENTE')) {
            return ResponseUtils.error(res, 'Solo clientes pueden pagar actividades', 403);
        }
        
        // Validar apto físico
        const todasInscripciones = await db.query(
            'SELECT aptitud_fisica, fecha_vencimiento_apto FROM cliente WHERE id_usuario = ?',
            [userId]
        );
        for (const insc of todasInscripciones) {
            if (insc.aptitud_fisica === 'NO APTO') {
                return ResponseUtils.error(res, 'No puede inscribirse, apto físico NO APTO', 400);
            }
            if (insc.fecha_vencimiento_apto && new Date(insc.fecha_vencimiento_apto) < new Date()) {
                return ResponseUtils.error(res, 'No puede inscribirse, apto físico vencido', 400);
            }
        }
        
        const actividad = await db.queryOne('SELECT * FROM actividad WHERE id_actividad=?', [id_actividad]);
        if (!actividad) return ResponseUtils.notFound(res, 'Actividad no encontrada');

        const preference = new Preference(client);
        const result = await preference.create({
            body: {
                items: [{
                    id: String(actividad.id_actividad),
                    title: `${actividad.nombre_actividad} — Mensualidad`,
                    quantity: 1,
                    unit_price: Number(actividad.precio_mensual),
                    currency_id: 'ARS'
                }],
                payer: { email: req.user.email || 'cliente@gymcontrol.com' },
                back_urls: {
                    success: `${process.env.FRONTEND_URL}/perfil?pago=success&actividad=${id_actividad}`,
                    failure: `${process.env.FRONTEND_URL}/perfil?pago=failure`,
                    pending: `${process.env.FRONTEND_URL}/perfil?pago=pending`
                },
                // auto_return: 'approved',  // ❌ requiere back_urls públicas (no localhost) — comentado para dev local
                notification_url: `${process.env.BACKEND_URL || 'http://localhost:3000'}/api/pagos/webhook`,
                metadata: {
                    tipo: 'actividad',
                    userId: req.user.id,
                    id_actividad
                }
            }
        });
        return ResponseUtils.success(res, {
            id: result.id,
            init_point: result.init_point,
            sandbox_init_point: result.sandbox_init_point
        });
    } catch (e) {
        return ResponseUtils.error(res, e.message);
    }
  }

  // Webhook que recibe Mercado Pago cuando se aprueba un pago
  async webhook(req, res) {
    try {
      const { type, data } = req.body;
      
      if (type === 'payment' && data?.id) {
        const payment = new Payment(client);
        const paymentData = await payment.get({ id: data.id });
        
        if (paymentData.status === 'approved') {
          const meta = paymentData.metadata;
          
          // Si es pago de ACTIVIDAD -> actualizar cliente
		  // Dentro del método webhook, en la sección de meta?.tipo === 'actividad':
  if (meta?.tipo === 'actividad') {
    const userId = meta.userId;
    const idActividad = meta.id_actividad;
    
    // Inscribir si no está inscripto
    const existing = await db.queryOne(
        'SELECT * FROM cliente WHERE id_usuario = ? AND id_actividad = ?',
        [userId, idActividad]
    );
    if (!existing) {
        await db.query(
            'INSERT INTO cliente (id_usuario, id_actividad, aptitud_fisica) VALUES (?, ?, ?)',
            [userId, idActividad, 'APTO']
        );
    }
    
    // Pagar la mensualidad
    const venc = new Date();
    venc.setDate(venc.getDate() + 30);
    await db.query(
        'UPDATE cliente SET pago_mensual="SI", fecha_vencimiento=? WHERE id_usuario=? AND id_actividad=?',
        [venc.toISOString().split('T')[0], userId, idActividad]
    );
  }
		  
          // Si es pago de TIENDA -> crear pedido
          else if (meta?.tipo === 'tienda') {
            const items = JSON.parse(meta.items || '[]');
            let total = items.reduce((s, i) => s + i.precio_unitario * i.cantidad, 0);
            
            const r = await db.query(
              'INSERT INTO pedido (id_usuario,total,estado,metodo_pago,nombre_comprador,email_comprador) VALUES (?,?, "Pendiente", "Mercado Pago",?,?)',
              [meta.userId || null, total, meta.nombre_comprador, paymentData.payer?.email]
            );
            
            for (const item of items) {
              await db.query(
                'INSERT INTO detalle_pedido (id_pedido,id_producto,cantidad,precio_unitario) VALUES (?,?,?,?)',
                [r.insertId, item.id_producto, item.cantidad, item.precio_unitario]
              );
              await db.query(
                'UPDATE producto SET stock=stock-? WHERE id_producto=? AND stock >=?',
                [item.cantidad, item.id_producto, item.cantidad]
              );
            }
          }
        }
      }
      
      // Siempre responder 200 a Mercado Pago
      res.sendStatus(200);
    } catch (e) {
      console.error('Webhook error:', e);
      res.sendStatus(500);
    }
  }
}