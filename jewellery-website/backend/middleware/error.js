export function notFound(req, res) {
  res.status(404).json({ message: 'Route not found' });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = err.status || (['ValidationError', 'ZodError', 'CastError'].includes(err.name) ? 400 : 500);
  if (process.env.NODE_ENV !== 'production') console.error(err);
  res.status(status).json({
    message: status === 500 ? 'An unexpected server error occurred' : err.message,
    ...(process.env.NODE_ENV !== 'production' && err.errors ? { errors: err.errors } : {})
  });
}
