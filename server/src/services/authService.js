import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db.js';

export const login = async ({ identifier, password }) => {
  const result = await pool.query(
    `SELECT id, name, username, email, password_hash, role
     FROM users
     WHERE username = $1 OR email = $1
     LIMIT 1`,
    [identifier]
  );

  if (result.rowCount === 0) {
    const err = new Error('Username/email atau password salah.');
    err.statusCode = 401;
    throw err;
  }

  const user = result.rows[0];
  const isPasswordMatch = await bcrypt.compare(password, user.password_hash);

  if (!isPasswordMatch) {
    const err = new Error('Username/email atau password salah.');
    err.statusCode = 401;
    throw err;
  }

  if (!process.env.JWT_SECRET) {
    const err = new Error('Konfigurasi JWT_SECRET belum diatur pada server.');
    err.statusCode = 500;
    throw err;
  }

  const token = jwt.sign(
    {
      id: user.id,
      username: user.username,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '1d',
    }
  );

  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role,
    },
  };
};
