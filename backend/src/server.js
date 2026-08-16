require('dotenv').config();
const { validateEnv } = require('./config/env');

// Validate env before doing anything else
validateEnv();

const connectDB = require('./config/db');
const app = require('./app');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  const server = app.listen(PORT, () => {
    logger.info(`─────────────────────────────────────────────`);
    logger.info(`  Campus Market Admin API`);
    logger.info(`  Environment : ${process.env.NODE_ENV}`);
    logger.info(`  Port        : ${PORT}`);
    logger.info(`  URL         : http://localhost:${PORT}`);
    logger.info(`─────────────────────────────────────────────`);
  });

  // ── Port already in use ─────────────────────────────────────────────────────
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      logger.error(`────────────────────────────────────────────────────────────`);
      logger.error(`  Port ${PORT} is already in use!`);
      logger.error(`  Run this command to free it, then try again:`);
      logger.error(`  npx kill-port ${PORT}`);
      logger.error(`────────────────────────────────────────────────────────────`);
      process.exit(1);
    } else {
      throw err;
    }
  });

  // Graceful shutdown
  const shutdown = (signal) => {
    logger.info(`${signal} received — shutting down gracefully...`);
    server.close(() => {
      logger.info('HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // Unhandled rejections — log and exit
  process.on('unhandledRejection', (reason) => {
    logger.error(`Unhandled Rejection: ${reason}`);
    server.close(() => process.exit(1));
  });
};

startServer();
