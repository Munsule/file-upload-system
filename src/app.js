'use strict';

const express = require('express');
const uploadRoutes = require('./routes/uploadRoutes');
const { errorHandler, notFoundHandler } = require('./middleware/errorHandler');

const app = express();

// ── Body parsers ──────────────────────────────────────────────────────────────
// Note: multipart/form-data is parsed by Multer in the route layer, not here.
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api', uploadRoutes);

// ── Root info route ───────────────────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.status(200).json({
    service:     'File Upload System',
    version:     '1.0.0',
    endpoints: {
      health: 'GET  /api/health',
      upload: 'POST /api/upload  (multipart/form-data, field: "file")',
    },
    docs: 'See README.md for usage and curl examples.',
  });
});

// ── Error handling (must come AFTER routes) ───────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
