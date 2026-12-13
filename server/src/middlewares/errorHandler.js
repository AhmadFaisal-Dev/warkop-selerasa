const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const status = statusCode >= 400 && statusCode < 500 ? 'fail' : 'error';

  if (statusCode >= 500) {
    console.error('[Server Error]:', err.message);
  }

  return res.status(statusCode).json({
    status,
    message: err.message || 'Terjadi kesalahan internal pada server.',
  });
};

export default errorHandler;
