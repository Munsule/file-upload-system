'use strict';

// Load environment variables FIRST, before any other module reads process.env
require('dotenv').config();

const app = require('./app');
const { configureCloudinary } = require('./config/cloudinary');

// ── Initialise Cloudinary ─────────────────────────────────────────────────────
try {
  configureCloudinary();
  console.log('[Cloudinary] SDK configured successfully.');
} catch (err) {
  console.error('[Startup Error]', err.message);
  process.exit(1);
}

// ── Start HTTP server ─────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════╗
║       File Upload System is running      ║
╠══════════════════════════════════════════╣
║  Environment : ${(process.env.NODE_ENV || 'development').padEnd(25)}║
║  Port        : ${String(PORT).padEnd(25)}║
║  Health      : http://localhost:${PORT}/api/health
╚══════════════════════════════════════════╝
  `);
});

// ── Graceful shutdown ─────────────────────────────────────────────────────────
function shutdown(signal) {
  console.log(`\n[Server] Received ${signal}. Shutting down gracefully...`);
  server.close(() => {
    console.log('[Server] HTTP server closed.');
    process.exit(0);
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT',  () => shutdown('SIGINT'));

// Unhandled promise rejections
process.on('unhandledRejection', (reason) => {
  console.error('[UnhandledRejection]', reason);
  shutdown('unhandledRejection');
});
