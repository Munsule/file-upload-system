'use strict';

const express = require('express');
const { upload }          = require('../config/multer');
const { uploadFile, healthCheck } = require('../controllers/uploadController');

const router = express.Router();

// ── Health check ──────────────────────────────────────────────────────────────
router.get('/health', healthCheck);

// ── File upload ───────────────────────────────────────────────────────────────
/**
 * POST /api/upload
 *
 * upload.single('file') runs Multer, validating the size & MIME type.
 * On success, control passes to uploadFile which streams to Cloudinary.
 * On Multer errors, they bubble to the global errorHandler middleware.
 */
router.post('/upload', upload.single('file'), uploadFile);

module.exports = router;
