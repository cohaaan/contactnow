import { Server as SocketServer } from 'socket.io';
import { Server as HttpServer } from 'http';
import { verifyToken } from '../auth/auth.service.js';
import { updatePresence } from '../presence/presence.service.js';
import logger from '../utils/logger.js';

export const initializeSocket = (server: HttpServer) => {
  const io = new SocketServer(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      credentials: true,
    },
  });

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication error'));
      }

      const { userId } = verifyToken(token);
      socket.data.userId = userId;
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId;
    logger.info(`User connected: ${userId}`);

    // Join workspace room
    socket.on('join:workspace', async (workspaceId: string) => {
      socket.join(`workspace:${workspaceId}`);
      await updatePresence(userId, workspaceId, 'active');

      // Broadcast presence change
      io.to(`workspace:${workspaceId}`).emit('presence:changed', {
        userId,
        status: 'active',
      });
    });

    // Join channel room
    socket.on('join:channel', (channelId: string) => {
      socket.join(`channel:${channelId}`);
      logger.debug(`User ${userId} joined channel ${channelId}`);
    });

    // Leave channel room
    socket.on('leave:channel', (channelId: string) => {
      socket.leave(`channel:${channelId}`);
    });

    // Typing indicators
    socket.on('typing:start', (data: { channelId: string; userName: string }) => {
      socket.to(`channel:${data.channelId}`).emit('user:typing', {
        channelId: data.channelId,
        userId,
        userName: data.userName,
      });
    });

    socket.on('typing:stop', (channelId: string) => {
      socket.to(`channel:${channelId}`).emit('user:typing', {
        channelId,
        userId,
        userName: null,
      });
    });

    // Presence updates
    socket.on('presence:update', async (data: { workspaceId: string; status: 'active' | 'away' | 'dnd' }) => {
      await updatePresence(userId, data.workspaceId, data.status);

      io.to(`workspace:${data.workspaceId}`).emit('presence:changed', {
        userId,
        status: data.status,
      });
    });

    // Handle disconnection
    socket.on('disconnect', async () => {
      logger.info(`User disconnected: ${userId}`);

      // Get all workspace rooms the user was in
      const rooms = Array.from(socket.rooms);
      for (const room of rooms) {
        if (room.startsWith('workspace:')) {
          const workspaceId = room.replace('workspace:', '');
          await updatePresence(userId, workspaceId, 'away');

          io.to(room).emit('presence:changed', {
            userId,
            status: 'away',
          });
        }
      }
    });
  });

  return io;
};

export type SocketIO = ReturnType<typeof initializeSocket>;
