// src/controllers/AuthController.js
import { AuthService } from '../services/AuthService.js';
import { ResponseUtils } from '../utils/response.utils.js';

const authService = new AuthService();

export class AuthController {
  async register(req, res) {
    try {
      const result = await authService.register(req.body);
      return ResponseUtils.success(res, result, 'Registro exitoso', 201);
    } catch (err) {
      return ResponseUtils.error(res, err.message, 400);
    }
  }

  async login(req, res) {
    try {
      const { login, password } = req.body;
      const result = await authService.login(login, password);
      return ResponseUtils.success(res, result, 'Login exitoso');
    } catch (err) {
      return ResponseUtils.error(res, err.message, 401);
    }
  }

  async refresh(req, res) {
    try {
      const { refreshToken } = req.body;
      const result = await authService.refresh(refreshToken);
      return ResponseUtils.success(res, result);
    } catch (err) {
      return ResponseUtils.error(res, err.message, 401);
    }
  }

  async logout(req, res) {
    try {
      const { refreshToken } = req.body;
      await authService.logout(refreshToken);
      return ResponseUtils.success(res, null, 'Sesión cerrada');
    } catch (err) {
      return ResponseUtils.error(res, err.message);
    }
  }
}