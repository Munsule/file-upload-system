'use strict';

const multer = require('multer');

// ─── Constants ────────────────────────────────────────────────────────────────

const MAX_FILE_SIZE_MB  = Number(process.env.MAX_FILE_SIZE_MB) || 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

/** Allowed MIME types. Extend this list to support more formats. */
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
  'image/bmp',
  'image/tiff',
]);

// ─── Multer Configuration ─────────────────────────────────────────────────────

/**
 * Use memoryStorage so the file buffer is available on req.file.buffer,
 * which we stream directly to Cloudinary without writing to disk.
 */
const storage = multer.memoryStorage();

/**
 * MIME-type filter.
 * Returning `cb(null, true)` accepts the file; `cb(null, false)` silently
 * rejects it — we instead call `cb(error)` to surface a descriptive message.
 */
function fileFilter(_req, file, cb) {
  if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      Object.assign(new Error(
        `Unsupported file type: "${file.mimetype}". ` +
        `Allowed types: ${[...ALLOWED_MIME_TYPES].join(', ')}.`
      ), { code: 'INVALID_MIME_TYPE', statusCode: 415 })
    );
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files:    1, // accept exactly one file per request
  },
});

module.exports = { upload, MAX_FILE_SIZE_MB, ALLOWED_MIME_TYPES };
