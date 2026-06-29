// src/utils/response.utils.js
export class ResponseUtils {
  static success(res, data = null, message = 'OK', status = 200) {
    return res.status(status).json({ success: true, message, data });
  }

  static error(res, message = 'Error', status = 500, details = null) {
    return res.status(status).json({ success: false, message, details });
  }

  static notFound(res, message = 'No encontrado') {
    return res.status(404).json({ success: false, message });
  }

  static unauthorized(res, message = 'No autorizado') {
    return res.status(401).json({ success: false, message });
  }

  static forbidden(res, message = 'Acceso denegado') {
    return res.status(403).json({ success: false, message });
  }
}