// backend/src/controllers/UsuarioController.js
import { UsuarioRepository } from '../repositories/UsuarioRepository.js';
import { PasswordUtils } from '../utils/password.utils.js';
import { ResponseUtils } from '../utils/response.utils.js';
import db from '../config/database.js';
import { processImage } from '../middlewares/upload.middleware.js';

const repo = new UsuarioRepository();

export class UsuarioController {
    async getPerfil(req, res) {
        try {
            const user = await repo.findById(req.user.id);
            if (!user) return ResponseUtils.notFound(res);
            delete user.password;
            return ResponseUtils.success(res, user);
        } catch (e) { return ResponseUtils.error(res, e.message); }
    }

    async update(req, res) {
        try {
            if (String(req.user.id) !== String(req.params.id) && !req.user.roles?.includes('ADMINISTRADOR')) {
                return ResponseUtils.forbidden(res);
            }
            const allowed = ['email', 'telefono', 'domicilio', 'login'];
            const body = {};
            allowed.forEach(k => { if (req.body[k] !== undefined) body[k] = req.body[k]; });
            if (req.file && req.file.buffer && req.file.buffer.length > 0) {
                try {
                    body.foto = await processImage(req.file.buffer, 'avatar');
                } catch (imgErr) {
                    return ResponseUtils.error(res, 'Error al procesar la imagen: ' + imgErr.message, 400);
                }
            }
            if (Object.keys(body).length) await repo.update(req.params.id, body);
            return ResponseUtils.success(res, null, 'Actualizado');
        } catch (e) { return ResponseUtils.error(res, e.message, 400); }
    }

    async changePassword(req, res) {
        try {
            const user = await repo.findById(req.params.id);
            if (!user) return ResponseUtils.notFound(res);
            if (String(req.user.id) !== String(req.params.id)) return ResponseUtils.forbidden(res);
            const valid = await PasswordUtils.compare(req.body.currentPassword, user.password);
            if (!valid) return ResponseUtils.error(res, 'Contraseña actual incorrecta', 400);
            const hashed = await PasswordUtils.hash(req.body.newPassword);
            await repo.update(req.params.id, { password: hashed });
            return ResponseUtils.success(res, null, 'Contraseña actualizada');
        } catch (e) { return ResponseUtils.error(res, e.message); }
    }

    async delete(req, res) {
        try {
            if (String(req.user.id) !== String(req.params.id) && !req.user.roles?.includes('ADMINISTRADOR')) {
                return ResponseUtils.forbidden(res);
            }
            await repo.update(req.params.id, { estado: 'INACTIVO' });
            return ResponseUtils.success(res, null, 'Cuenta dada de baja');
        } catch (e) { return ResponseUtils.error(res, e.message); }
    }

    async getActividades(req, res) {
        try {
            const rows = await db.query(
                `SELECT c.*, a.nombre_actividad, a.precio_mensual, a.imagen_url, a.dias, a.horario
                 FROM cliente c JOIN actividad a ON c.id_actividad = a.id_actividad
                 WHERE c.id_usuario = ?`, [req.user.id]
            );
            return ResponseUtils.success(res, rows);
        } catch (e) { return ResponseUtils.error(res, e.message); }
    }

    async inscribirActividad(req, res) {
        try {
            const { id_actividad } = req.body;
            // Validar apto físico — leer desde cliente si ya tiene inscripciones
            const cli = await db.queryOne('SELECT * FROM cliente WHERE id_usuario = ? LIMIT 1', [req.user.id]);
            if (cli) {
                if (cli.aptitud_fisica === 'NO APTO') return ResponseUtils.error(res, 'No puede inscribirse: apto físico NO APTO', 400);
                if (cli.fecha_vencimiento_apto && new Date(cli.fecha_vencimiento_apto) < new Date()) {
                    return ResponseUtils.error(res, 'No puede inscribirse: apto físico vencido', 400);
                }
            }
            const existing = await db.queryOne('SELECT * FROM cliente WHERE id_usuario = ? AND id_actividad = ?', [req.user.id, id_actividad]);
            if (!existing) {
                await db.query('INSERT INTO cliente (id_usuario, id_actividad) VALUES (?, ?)', [req.user.id, id_actividad]);
            }
            return ResponseUtils.success(res, null, 'Inscripto');
        } catch (e) { return ResponseUtils.error(res, e.message, 400); }
    }

    async pagarMensualidad(req, res) {
        try {
            const { id_actividad } = req.body;
            const cli = await db.queryOne('SELECT * FROM cliente WHERE id_usuario = ? AND id_actividad = ?', [req.user.id, id_actividad]);
            if (!cli) return ResponseUtils.error(res, 'No estás inscripto en esta actividad', 400);
            if (cli.aptitud_fisica === 'NO APTO') return ResponseUtils.error(res, 'No puede pagar: apto físico NO APTO', 400);
            if (cli.fecha_vencimiento_apto && new Date(cli.fecha_vencimiento_apto) < new Date()) {
                return ResponseUtils.error(res, 'No puede pagar: apto físico vencido', 400);
            }
            const venc = new Date();
            venc.setDate(venc.getDate() + 30);
            await db.query(
                'UPDATE cliente SET pago_mensual="SI", fecha_vencimiento=? WHERE id_usuario=? AND id_actividad=?',
                [venc.toISOString().split('T')[0], req.user.id, id_actividad]
            );
            return ResponseUtils.success(res, null, 'Mensualidad pagada');
        } catch (e) { return ResponseUtils.error(res, e.message); }
    }

    // ✅ NUEVO: inscribir y pagar en un solo paso (efectivo/transferencia desde detalle de actividad)
    // El frontend llama a POST /usuarios/perfil/inscribir-y-pagar — este endpoint no existía,
    // por eso aparecía "Error en la petición".
    async inscribirYPagar(req, res) {
        try {
            const { id_actividad } = req.body;
            const userId = req.user.id;

            if (!req.user.roles?.includes('CLIENTE')) {
                return ResponseUtils.error(res, 'Solo clientes pueden inscribirse a actividades', 403);
            }

            // Validar apto físico — leer desde cualquier inscripción existente del cliente
            const aptoActual = await db.queryOne(
                'SELECT aptitud_fisica, fecha_vencimiento_apto FROM cliente WHERE id_usuario = ? LIMIT 1',
                [userId]
            );
            if (aptoActual) {
                if (aptoActual.aptitud_fisica === 'NO APTO') {
                    return ResponseUtils.error(res, 'No puede inscribirse: apto físico NO APTO', 400);
                }
                if (aptoActual.fecha_vencimiento_apto && new Date(aptoActual.fecha_vencimiento_apto) < new Date()) {
                    return ResponseUtils.error(res, 'No puede inscribirse: apto físico vencido', 400);
                }
            }

            const actividad = await db.queryOne('SELECT * FROM actividad WHERE id_actividad = ?', [id_actividad]);
            if (!actividad) return ResponseUtils.notFound(res, 'Actividad no encontrada');

            // Inscribir si no está inscripto. Si ya tiene otras inscripciones, copiar el apto.
            const existing = await db.queryOne(
                'SELECT * FROM cliente WHERE id_usuario = ? AND id_actividad = ?',
                [userId, id_actividad]
            );
            if (!existing) {
                // Propagar el apto físico vigente al nuevo registro
                const aptoFisica = aptoActual?.aptitud_fisica || 'APTO';
                const fechaApto = aptoActual?.fecha_vencimiento_apto || null;
                await db.query(
                    'INSERT INTO cliente (id_usuario, id_actividad, aptitud_fisica, fecha_vencimiento_apto) VALUES (?, ?, ?, ?)',
                    [userId, id_actividad, aptoFisica, fechaApto]
                );
            }

            // Registrar el pago — 30 días desde hoy
            const venc = new Date();
            venc.setDate(venc.getDate() + 30);
            await db.query(
                'UPDATE cliente SET pago_mensual="SI", fecha_vencimiento=? WHERE id_usuario=? AND id_actividad=?',
                [venc.toISOString().split('T')[0], userId, id_actividad]
            );

            return ResponseUtils.success(res, null, '¡Inscripción y pago realizados correctamente!');
        } catch (e) { return ResponseUtils.error(res, e.message, 400); }
    }

    async getTourStatus(req, res) {
        try {
            const rol = req.query.rol || 'CLIENTE';
            const row = await db.queryOne('SELECT * FROM tour_usuario WHERE id_usuario = ? AND rol = ?', [req.user.id, rol]);
            return ResponseUtils.success(res, row || { completado: 0, no_volver_mostrar: 0 });
        } catch (e) { return ResponseUtils.error(res, e.message); }
    }

    async setTourStatus(req, res) {
        try {
            const { rol, completado, no_volver_mostrar, version } = req.body;
            const existing = await db.queryOne('SELECT * FROM tour_usuario WHERE id_usuario = ? AND rol = ?', [req.user.id, rol]);
            if (existing) {
                await db.query(
                    'UPDATE tour_usuario SET completado=?, no_volver_mostrar=?, version=? WHERE id_usuario=? AND rol=?',
                    [completado ? 1 : 0, no_volver_mostrar ? 1 : 0, version || 1, req.user.id, rol]
                );
            } else {
                await db.query(
                    'INSERT INTO tour_usuario (id_usuario, rol, completado, no_volver_mostrar, version) VALUES (?,?,?,?,?)',
                    [req.user.id, rol, completado ? 1 : 0, no_volver_mostrar ? 1 : 0, version || 1]
                );
            }
            return ResponseUtils.success(res, null, 'Tour actualizado');
        } catch (e) { return ResponseUtils.error(res, e.message); }
    }

    async getNotificaciones(req, res) {
        try {
            const notifs = await db.query(
                'SELECT * FROM notificacion WHERE id_usuario = ? ORDER BY fecha DESC LIMIT 20',
                [req.user.id]
            );
            return ResponseUtils.success(res, notifs);
        } catch (e) { return ResponseUtils.error(res, e.message); }
    }

    async marcarLeida(req, res) {
        try {
            await db.query(
                'UPDATE notificacion SET leida = 1 WHERE id_notificacion = ? AND id_usuario = ?',
                [req.params.id, req.user.id]
            );
            return ResponseUtils.success(res, null, 'Marcada como leída');
        } catch (e) { return ResponseUtils.error(res, e.message); }
    }
}