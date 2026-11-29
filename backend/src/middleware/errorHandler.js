export function errorHandler(err, req, res, _next) {
  console.error('[API Error]', err);
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.message || 'Internal Server Error',
  });
}
