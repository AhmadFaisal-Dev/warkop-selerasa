import jwt from 'jsonwebtoken';

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    const err = new Error('Akses ditolak. Token autentikasi tidak ditemukan.');
    err.statusCode = 401;
    return next(err);
  }

  const token = authHeader.slice(7).trim();

  if (!token) {
    const err = new Error('Akses ditolak. Token autentikasi tidak ditemukan.');
    err.statusCode = 401;
    return next(err);
  }

  if (!process.env.JWT_SECRET) {
    const err = new Error('Konfigurasi JWT_SECRET belum diatur pada server.');
    err.statusCode = 500;
    return next(err);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    return next();
  } catch (verifyErr) {
    const err = new Error('Token tidak valid atau telah kedaluwarsa.');
    err.statusCode = 401;
    return next(err);
  }
};

export default authMiddleware;
