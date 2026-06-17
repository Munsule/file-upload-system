'use strict';

const { uploadToCloudinary } = require('../config/cloudinary');
const { MAX_FILE_SIZE_MB }   = require('../config/multer');

/**
 * POST /api/upload
 *
 * Expects: multipart/form-data with a single field named "file".
 * Returns: JSON with secure_url and public_id on success, or an error object.
 */
async function uploadFile(req, res) {
  // req.file is populated by Multer if everything passed validation
  if (!req.file) {
    return res.status(400).json({
      success: false,
      error:   'No file received. Send a multipart/form-data request with a "file" field.',
    });
  }

  try {
    const { secure_url, public_id, format, bytes } = await uploadToCloudinary(
      req.file.buffer,
      req.file.mimetype,
      req.file.originalname
    );

    return res.status(201).json({
      success:    true,
      message:    'File uploaded successfully.',
      data: {
        secure_url,
        public_id,
        format,
        size_bytes: bytes,
        original_name: req.file.originalname,
      },
    });
  } catch (cloudinaryError) {
    console.error('[Cloudinary Error]', cloudinaryError);

    return res.status(502).json({
      success: false,
      error:   'Failed to upload file to Cloudinary.',
      details: cloudinaryError.message || 'Unknown Cloudinary error.',
    });
  }
}

/**
 * GET /api/health
 * Simple health-check endpoint.
 */
function healthCheck(_req, res) {
  res.status(200).json({
    success: true,
    status:  'ok',
    service: 'file-upload-system',
    timestamp: new Date().toISOString(),
    limits: {
      max_file_size_mb: MAX_FILE_SIZE_MB,
      allowed_types: ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml', 'image/bmp', 'image/tiff'],
    },
  });
}

module.exports = { uploadFile, healthCheck };
