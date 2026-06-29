// src/services/AuthService.js
import { UsuarioRepository } from '../repositories/UsuarioRepository.js';
import { PasswordUtils } from '../utils/password.utils.js';
import { JwtUtils } from '../utils/jwt.utils.js';
import db from '../config/database.js';

const usuarioRepo = new UsuarioRepository();

export class AuthService {
  async register(data) {
    const { login, cuit_dni, password, confirmPassword } = data;
    if (password !== confirmPassword) throw new Error('Las contraseñas no coinciden');
    const existing = await usuarioRepo.findByLogin(login);
    if (existing) throw new Error('El login ya está en uso');
    const existingDni = await usuarioRepo.findByCuitDni(cuit_dni);
    if (existingDni) throw new Error('El CUIT/DNI ya está registrado');
    const hashed = await PasswordUtils.hash(password);
    const id = await usuarioRepo.create({ ...data, password: hashed });
    return { id, message: 'Registro exitoso. Aguarde aprobación del administrador.' };
  }

  async login(login, password) {
    const user = await usuarioRepo.findByLogin(login);
    if (!user) throw new Error('Credenciales inválidas');
    if (user.estado === 'PENDIENTE') throw new Error('Tu cuenta está pendiente de aprobación');
    if (user.estado === 'INACTIVO') throw new Error('Tu cuenta está inactiva');
    const valid = await PasswordUtils.compare(password, user.password);
    if (!valid) throw new Error('Credenciales inválidas');
    const payload = {
      id: user.id_usuario,
      login: user.login,
      nombre: user.nombre,
      roles: user.roles || []
    };
    const accessToken = JwtUtils.generateAccessToken(payload);
    const refreshToken = JwtUtils.generateRefreshToken(payload);
    const expira = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await db.query(
      'INSERT INTO refresh_token (id_usuario, token, expira) VALUES (?, ?, ?)',
      [user.id_usuario, refreshToken, expira]
    );
    return {
      accessToken,
      refreshToken,
      user: { id: user.id_usuario, login: user.login, nombre: user.nombre, apellido: user.apellido, roles: user.roles, foto: user.foto }
    };
  }

  async refresh(refreshToken) {
    const record = await db.queryOne(
      'SELECT * FROM refresh_token WHERE token = ? AND revocado = 0 AND expira > NOW()',
      [refreshToken]
    );
    if (!record) throw new Error('Refresh token inválido');
    const decoded = JwtUtils.verifyRefreshToken(refreshToken);
    const user = await usuarioRepo.findById(decoded.id);
    if (!user) throw new Error('Usuario no encontrado');
    const payload = { id: user.id_usuario, login: user.login, nombre: user.nombre, roles: user.roles };
    const newAccessToken = JwtUtils.generateAccessToken(payload);
    return { accessToken: newAccessToken };
  }

  async logout(refreshToken) {
    await db.query('UPDATE refresh_token SET revocado = 1 WHERE token = ?', [refreshToken]);
  }
}