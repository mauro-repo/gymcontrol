// src/app.js
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createServer } from 'http';
import { Server } from 'socket.io';
dotenv.config();

import { apiLimiter } from './middlewares/rateLimit.middleware.js';
import { errorHandler } from './middlewares/error.middleware.js';

import authRoutes from './routes/auth.routes.js';
import usuarioRoutes from './routes/usuario.routes.js';
import actividadRoutes from './routes/actividad.routes.js';
import asistenciaRoutes from './routes/asistencia.routes.js';
import tiendaRoutes from './routes/tienda.routes.js';
import pedidoRoutes from './routes/pedido.routes.js';
import staffRoutes from './routes/staff.routes.js';
import adminRoutes from './routes/admin.routes.js';
import chatRoutes from './routes/chat.routes.js';
import pagoRoutes from './routes/pago.routes.js';

// ✅ NUEVO: Importar db para la ruta pública de configuración
import db from './config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = createServer(app);

export const io = new Server(httpServer, {
  cors: { origin: process.env.FRONTEND_URL || '*', credentials: true }
});

io.on('connection', (socket) => {
  console.log('Socket conectado:', socket.id);
  socket.on('disconnect', () => console.log('Socket desconectado:', socket.id));
});

export { httpServer };

app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
app.use(apiLimiter);

app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuarioRoutes);
app.use('/api/actividades', actividadRoutes);
app.use('/api/asistencias', asistenciaRoutes);
app.use('/api/tienda', tiendaRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/pagos', pagoRoutes);

// ✅ NUEVO: ENDPOINT PÚBLICO DE CONFIGURACIÓN (sin autenticación)
// Permite que el footer muestre datos de contacto a cualquier visitante
app.get('/api/configuracion/publica', async (req, res) => {
  try {
    const rows = await db.query('SELECT clave, valor FROM configuracion');
    const config = Object.fromEntries(rows.map(r => [r.clave, r.valor]));
    
    // Devolver SOLO los campos públicos necesarios (sin info sensible)
    return res.json({
      success: true,
      data: {
        nombre_gimnasio: config.nombre_gimnasio || 'GymControl',
        whatsapp: config.whatsapp || '',
        telefono_gym: config.telefono_gym || '',
        email_gym: config.email_gym || '',
        domicilio_gym: config.domicilio_gym || '',
        instagram: config.instagram || '',
        facebook: config.facebook || '',
        logo_claro: config.logo_claro || '',
        logo_oscuro: config.logo_oscuro || '',
        tienda_activa: config.tienda_activa === '1'
      }
    });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
});

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => console.log(`GymControl API corriendo en puerto ${PORT}`));
export default app;