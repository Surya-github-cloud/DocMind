/**
 * Central error handler.
 * ------------------------------------------------------------
 * Ensures consistent error JSON responses.
 */

export default function errorHandler(err, req, res, next) {
  // eslint-disable-line no-unused-vars
  console.error('[DocMind Backend] Error:', err);

  const status = err?.statusCode || err?.status || 500;

  return res.status(status).json({
    success: false,
    message: err?.message || 'Internal Server Error'
  });
}

