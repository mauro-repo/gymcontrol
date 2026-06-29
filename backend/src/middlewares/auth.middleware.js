// src/middlewares/auth.middleware.js
import { JwtUtils } from '../utils/jwt.utils.js';
import { ResponseUtils } from '../utils/response.utils.js';

export const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return ResponseUtils.unauthorized(res, 'Token requerido');
  }
  const token = authHeader.split(' ')[1];
  try {
    const decoded = JwtUtils.verifyAccessToken(token);
    req.user = decoded;
    next();
  } catch (err) {
    return ResponseUtils.unauthorized(res, 'Token inválido o expirado');
  }
};

export const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      req.user = JwtUtils.verifyAccessToken(token);
    } catch (_) {
      req.user = null;
    }
  }
  next();
};