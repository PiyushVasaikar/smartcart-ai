/**
 * SmartCart AI Backend — Unified Error Handler Middleware
 */

export function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'An unexpected error occurred.';

  if (process.env.NODE_ENV !== 'production') {
    console.error(`[SmartCart API Error] ${status} ${req.method} ${req.path}: ${message}`);
    if (err.stack) console.error(err.stack);
  }

  res.status(status).json({
    success: false,
    error: message,
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString()
  });
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: `Route not found: ${req.method} ${req.path}`,
    timestamp: new Date().toISOString()
  });
}

export function createError(message, status = 400) {
  const err = new Error(message);
  err.status = status;
  return err;
}
