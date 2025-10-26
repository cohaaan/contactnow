import { createServer } from 'http';
import dotenv from 'dotenv';
import app from './app.js';
import { initializeSocket } from './realtime/socket.js';
import logger from './utils/logger.js';
import pool from './utils/db.js';
import redis from './utils/redis.js';

dotenv.config();

const PORT = process.env.PORT || 3000;

// Create HTTP server
const server = createServer(app);

// Initialize Socket.io
const io = initializeSocket(server);

// Graceful shutdown
const gracefulShutdown = async () => {
  logger.info('Shutting down gracefully...');

  // Close server
  server.close(() => {
    logger.info('HTTP server closed');
  });

  // Close database connection
  await pool.end();
  logger.info('Database connection closed');

  // Close Redis connection
  redis.disconnect();
  logger.info('Redis connection closed');

  process.exit(0);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
server.listen(PORT, () => {
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

// Handle unhandled rejections
process.on('unhandledRejection', (err: Error) => {
  logger.error('Unhandled rejection:', err);
  process.exit(1);
});

export { io };
