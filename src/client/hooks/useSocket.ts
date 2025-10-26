import { useEffect, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useStore } from '../store/useStore';

const SOCKET_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const useSocket = (token: string | null) => {
  const socketRef = useRef<Socket | null>(null);
  const addMessage = useStore((state) => state.addMessage);
  const updateMessage = useStore((state) => state.updateMessage);
  const deleteMessage = useStore((state) => state.deleteMessage);

  useEffect(() => {
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      withCredentials: true,
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('Socket connected');
    });

    socket.on('message:new', (message) => {
      addMessage(message.channelId, message);
    });

    socket.on('message:updated', ({ messageId, text, updatedAt, channelId }) => {
      updateMessage(channelId, messageId, { text, updatedAt });
    });

    socket.on('message:deleted', ({ messageId, channelId }) => {
      deleteMessage(channelId, messageId);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    return () => {
      socket.disconnect();
    };
  }, [token, addMessage, updateMessage, deleteMessage]);

  return {
    socket: socketRef.current,
    joinWorkspace: (workspaceId: string) => {
      socketRef.current?.emit('join:workspace', workspaceId);
    },
    joinChannel: (channelId: string) => {
      socketRef.current?.emit('join:channel', channelId);
    },
    leaveChannel: (channelId: string) => {
      socketRef.current?.emit('leave:channel', channelId);
    },
    sendTyping: (channelId: string, userName: string) => {
      socketRef.current?.emit('typing:start', { channelId, userName });
    },
    stopTyping: (channelId: string) => {
      socketRef.current?.emit('typing:stop', channelId);
    },
  };
};
