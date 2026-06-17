'use strict';

/**
 * Global error handler middleware.
 * Must have exactly 4 parameters so Express recognises it as an error handler.
 *
 * Handles:
 *  - Multer LIMIT_FILE_SIZE  → 413 Payload Too Large
 *  - Multer LIMIT_FILE_COUNT → 400 Bad Request
 *  - Custom INVALID_MIME_TYPE → 415 Unsupported Media Type
 *  - All other errors         → 500 Internal Server Error
 */
function errorHandler(err, _req, res, _next) {
  console.error('[Error]', err.message);

  // ── Multer: file too large ────────────────────────────────────────────────
  if (err.code === 'LIMIT_FILE_SIZE') {
    const { MAX_FILE_SIZE_MB } = require('../config/multer');
    return res.status(413).json({
      success: false,
      error:   `File too large. Maximum allowed size is ${MAX_FILE_SIZE_MB}MB.`,
      code:    'LIMIT_FILE_SIZE',
    });
  }

  // ── Multer: too many files ────────────────────────────────────────────────
  if (err.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({
      success: false,
      error:   'Only one file may be uploaded per request.',
      code:    'LIMIT_FILE_COUNT',
    });
  }

  // ── Custom: unsupported MIME type ─────────────────────────────────────────
  if (err.code === 'INVALID_MIME_TYPE') {
    return res.status(err.statusCode || 415).json({
      success: false,
      error:   err.message,
      code:    'INVALID_MIME_TYPE',
    });
  }

  // ── Multer: unexpected field name ─────────────────────────────────────────
  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({
      success: false,
      error:   'Unexpected field. Use the field name "file" for your upload.',
      code:    'LIMIT_UNEXPECTED_FILE',
    });
  }

  // ── Fallback ──────────────────────────────────────────────────────────────
  const statusCode = err.statusCode || err.status || 500;
  return res.status(statusCode).json({
    success: false,
    error:   process.env.NODE_ENV === 'production'
               ? 'An internal server error occurred.'
               : err.message,
    code:    err.code || 'INTERNAL_ERROR',
  });
}

/**
 * 404 handler for unmatched routes.
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error:   `Route not found: ${req.method} ${req.originalUrl}`,
    code:    'NOT_FOUND',
  });
}

module.exports = { errorHandler, notFoundHandler };
