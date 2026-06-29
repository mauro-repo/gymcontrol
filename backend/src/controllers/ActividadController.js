// src/controllers/ActividadController.js
import { ActividadService } from '../services/ActividadService.js';
import { ResponseUtils } from '../utils/response.utils.js';

const svc = new ActividadService();

export class ActividadController {
  async getAll(req, res) {
    try {
      const data = await svc.getAll();
      return ResponseUtils.success(res, data);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async getById(req, res) {
    try {
      const data = await svc.getById(req.params.id);
      if (!data) return ResponseUtils.notFound(res);
      return ResponseUtils.success(res, data);
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

 async create(req, res) {
  try {
    const body = { ...req.body };
    if (req.file) body.imagen_url = req.file.processedUrl;  // ✅
    const data = await svc.create(body);
    return ResponseUtils.success(res, data, 'Actividad creada', 201);
  } catch (e) { return ResponseUtils.error(res, e.message, 400); }
 }

 async update(req, res) {
  try {
    const body = { ...req.body };
    if (req.file) body.imagen_url = req.file.processedUrl;  // ✅
    await svc.update(req.params.id, body);
    return ResponseUtils.success(res, null, 'Actualizado');
  } catch (e) { return ResponseUtils.error(res, e.message, 400); }
 }

  async delete(req, res) {
    try {
      await svc.delete(req.params.id);
      return ResponseUtils.success(res, null, 'Eliminado');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }

  async vincularProfesor(req, res) {
    try {
      await svc.vincularProfesor(req.params.id, req.body.id_profesor);
      return ResponseUtils.success(res, null, 'Profesor vinculado');
    } catch (e) { return ResponseUtils.error(res, e.message, 400); }
  }

  async desvincularProfesor(req, res) {
    try {
      await svc.desvincularProfesor(req.params.id, req.params.profId);
      return ResponseUtils.success(res, null, 'Profesor desvinculado');
    } catch (e) { return ResponseUtils.error(res, e.message); }
  }
}