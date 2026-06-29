// src/controllers/AsistenciaController.js
import { AsistenciaService } from '../services/AsistenciaService.js';
import { ResponseUtils } from '../utils/response.utils.js';

const svc = new AsistenciaService();

export class AsistenciaController {
  async solicitarEntrada(req, res) {
    try {
      const result = await svc.solicitarEntrada(req.user.id, req.body.cuit_dni);
      return ResponseUtils.success(res, result);
    } catch (e) { return ResponseUtils.error(res, e.message, 400); }
  }
  async solicitarSalida(req, res) {
    try {
      const result = await svc.solicitarSalidaStaff(req.user.id, req.body.cuit_dni);
      return ResponseUtils.success(res, result);
    } catch (e) { return ResponseUtils.error(res, e.message, 400); }
  }
  async getPendientes(req, res) {
    try {
      return ResponseUtils.success(res, await svc.getPendientes());
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }
  async admitir(req, res) {
    try {
      await svc.admitir(req.params.id, req.body.observacion);
      return ResponseUtils.success(res, null, 'Admitida');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }
  async denegar(req, res) {
    try {
      await svc.denegar(req.params.id, req.body.observacion);
      return ResponseUtils.success(res, null, 'Denegada');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }
  async registrarSalida(req, res) {
    try {
      await svc.registrarSalida(req.params.id);
      return ResponseUtils.success(res, null, 'Salida registrada');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }
  async rechazarSalida(req, res) {
    try {
      await svc.rechazarSalida(req.params.id);
      return ResponseUtils.success(res, null, 'Salida rechazada');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }
  async getMias(req, res) {
    try {
      return ResponseUtils.success(res, await svc.getByUsuario(req.user.id));
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }
  async getByUsuario(req, res) {
    try {
      return ResponseUtils.success(res, await svc.getByUsuario(req.params.id, req.query.dias || 30));
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }
  async registrarPorAdmin(req, res) {
    try {
      const r = await svc.registrarPorAdmin(req.body.cuit_dni);
      return ResponseUtils.success(res, r);
    } catch (e) { return ResponseUtils.error(res, e.message, 400); }
  }
  async registrarSalidaManual(req, res) {
    try {
      const r = await svc.registrarSalidaManual(req.body.cuit_dni);
      return ResponseUtils.success(res, r);
    } catch (e) { return ResponseUtils.error(res, e.message, 400); }
  }
}