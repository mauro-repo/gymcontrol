// src/utils/password.utils.js
import bcrypt from 'bcryptjs';

export class PasswordUtils {
  static async hash(password) {
    return bcrypt.hash(password, 10);
  }

  static async compare(password, hash) {
    return bcrypt.compare(password, hash);
  }
}