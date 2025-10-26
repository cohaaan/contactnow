import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import { errorHandler } from './middleware/errorHandler.js';
import { apiLimiter, authLimiter, messageLimiter } from './middleware/rateLimiter.js';
import { requireAuth, requireWorkspaceAccess, requireChannelAccess, requireRole } from './auth/auth.middleware.js';

// Controllers
import * as authController from './auth/auth.controller.js';
import * as workspaceController from './workspaces/workspaces.controller.js';
import * as channelController from './channels/channels.controller.js';
import * as messageController from './messages/messages.controller.js';
import * as dmController from './direct-messages/dm.controller.js';
import * as fileController from './files/files.controller.js';
import * as searchController from './search/search.controller.js';
import * as userController from './users/users.controller.js';
import * as presenceController from './presence/presence.controller.js';
import * as integrationsController from './integrations/integrations.controller.js';

const app = express();

// Middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable for development
}));

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Auth routes
app.post('/api/auth/signup', authLimiter, authController.signupController);
app.post('/api/auth/login', authLimiter, authController.loginController);
app.post('/api/auth/logout', authController.logoutController);
app.get('/api/auth/me', requireAuth, authController.getMeController);

// Workspace routes
app.post('/api/workspaces', requireAuth, apiLimiter, workspaceController.createWorkspace);
app.get('/api/workspaces', requireAuth, apiLimiter, workspaceController.getUserWorkspaces);
app.get('/api/workspaces/:id', requireAuth, requireWorkspaceAccess, workspaceController.getWorkspace);
app.get('/api/workspaces/:id/members', requireAuth, requireWorkspaceAccess, workspaceController.getWorkspaceMembers);
app.post('/api/workspaces/:id/invite', requireAuth, requireWorkspaceAccess, requireRole(['owner', 'admin']), workspaceController.inviteUser);
app.put('/api/workspaces/:id/members/:userId', requireAuth, requireWorkspaceAccess, requireRole(['owner', 'admin']), workspaceController.updateMemberRole);
app.delete('/api/workspaces/:id/members/:userId', requireAuth, requireWorkspaceAccess, requireRole(['owner', 'admin']), workspaceController.removeMember);

// Channel routes
app.post('/api/workspaces/:wid/channels', requireAuth, requireWorkspaceAccess, apiLimiter, channelController.createChannel);
app.get('/api/workspaces/:wid/channels', requireAuth, requireWorkspaceAccess, channelController.getWorkspaceChannels);
app.get('/api/channels/:id', requireAuth, requireChannelAccess, channelController.getChannel);
app.post('/api/channels/:id/join', requireAuth, requireChannelAccess, channelController.joinChannel);
app.post('/api/channels/:id/leave', requireAuth, requireChannelAccess, channelController.leaveChannel);
app.put('/api/channels/:id', requireAuth, requireChannelAccess, channelController.updateChannel);
app.post('/api/channels/:id/archive', requireAuth, requireChannelAccess, channelController.archiveChannel);
app.get('/api/channels/:id/members', requireAuth, requireChannelAccess, channelController.getChannelMembers);
app.delete('/api/channels/:id/members/:userId', requireAuth, requireChannelAccess, channelController.removeMember);
app.post('/api/channels/:id/read', requireAuth, requireChannelAccess, channelController.markAsRead);

// Message routes
app.post('/api/channels/:id/messages', requireAuth, requireChannelAccess, messageLimiter, messageController.createMessage);
app.get('/api/channels/:id/messages', requireAuth, requireChannelAccess, messageController.getMessages);
app.put('/api/messages/:id', requireAuth, messageController.updateMessage);
app.delete('/api/messages/:id', requireAuth, messageController.deleteMessage);
app.post('/api/messages/:id/reactions', requireAuth, messageController.addReaction);
app.delete('/api/messages/:id/reactions/:emoji', requireAuth, messageController.removeReaction);
app.get('/api/messages/:id/thread', requireAuth, messageController.getThreadReplies);
app.post('/api/messages/:id/thread', requireAuth, messageLimiter, messageController.createMessage);
app.post('/api/messages/:id/pin', requireAuth, requireChannelAccess, messageController.pinMessage);
app.delete('/api/messages/:id/pin', requireAuth, requireChannelAccess, messageController.unpinMessage);
app.get('/api/channels/:id/pins', requireAuth, requireChannelAccess, messageController.getPinnedMessages);

// Direct message routes
app.post('/api/dm', requireAuth, apiLimiter, dmController.createOrGetDMGroup);
app.get('/api/workspaces/:workspaceId/dm', requireAuth, requireWorkspaceAccess, dmController.getUserDMGroups);
app.post('/api/dm/:groupId/messages', requireAuth, messageLimiter, dmController.createDMMessage);
app.get('/api/dm/:groupId/messages', requireAuth, dmController.getDMMessages);

// File routes
app.post('/api/files/upload', requireAuth, apiLimiter, fileController.uploadMiddleware, fileController.uploadFile);
app.get('/api/files/:id/download', requireAuth, fileController.getFileDownloadUrl);
app.delete('/api/files/:id', requireAuth, fileController.deleteFile);

// Search routes
app.get('/api/search', requireAuth, apiLimiter, searchController.search);

// User routes
app.get('/api/workspaces/:workspaceId/users', requireAuth, requireWorkspaceAccess, userController.getWorkspaceUsers);
app.put('/api/users/:id', requireAuth, userController.updateUser);
app.post('/api/users/avatar', requireAuth, userController.uploadMiddleware, userController.uploadAvatar);
app.get('/api/users/:id/preferences/:workspaceId', requireAuth, userController.getUserPreferences);
app.put('/api/users/:id/preferences/:workspaceId', requireAuth, userController.updateUserPreferences);

// Presence routes
app.post('/api/presence/:workspaceId', requireAuth, requireWorkspaceAccess, presenceController.updatePresence);
app.get('/api/presence/:workspaceId/:userId', requireAuth, requireWorkspaceAccess, presenceController.getUserPresence);
app.get('/api/presence/:workspaceId', requireAuth, requireWorkspaceAccess, presenceController.getWorkspacePresences);

// Integration routes
app.post('/api/integrations/:workspaceId/webhooks', requireAuth, requireWorkspaceAccess, requireRole(['owner', 'admin']), integrationsController.createWebhook);
app.post('/api/webhooks/:token', integrationsController.handleWebhook);
app.post('/api/integrations/:workspaceId/slash-commands', requireAuth, requireWorkspaceAccess, requireRole(['owner', 'admin']), integrationsController.createSlashCommand);
app.post('/api/integrations/:workspaceId/slash/:command', requireAuth, requireWorkspaceAccess, integrationsController.executeSlashCommand);

// Error handling
app.use(errorHandler);

export default app;
