// src/middlewares/role.middleware.js
import { ResponseUtils } from '../utils/response.utils.js';

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return ResponseUtils.unauthorized(res);
  const userRoles = req.user.roles || [];
  const hasRole = roles.some(r => userRoles.includes(r));
  if (!hasRole) return ResponseUtils.forbidden(res);
  next();
};