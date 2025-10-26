import { Request, Response, NextFunction } from 'express';
import { verifyToken, getUserById } from './auth.service.js';
import { AppError } from '../middleware/errorHandler.js';
import { query } from '../utils/db.js';
import { User } from '../../shared/types.js';

declare global {
  namespace Express {
    interface Request {
      user?: User;
      workspaceId?: string;
      channelId?: string;
    }
  }
}

export const requireAuth = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      throw new AppError('Authentication required', 401);
    }

    const { userId } = verifyToken(token);
    const user = await getUserById(userId);

    if (!user) {
      throw new AppError('User not found', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export const requireWorkspaceAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const workspaceId = req.params.workspaceId || req.params.wid;
    if (!workspaceId) {
      throw new AppError('Workspace ID required', 400);
    }

    // Check if user is a member of the workspace
    const result = await query(
      `SELECT role FROM workspace_members
       WHERE workspace_id = $1 AND user_id = $2 AND deleted_at IS NULL`,
      [workspaceId, req.user.id]
    );

    if (result.rows.length === 0) {
      throw new AppError('Access denied to this workspace', 403);
    }

    req.workspaceId = workspaceId;
    next();
  } catch (error) {
    next(error);
  }
};

export const requireChannelAccess = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    const channelId = req.params.channelId || req.params.id;
    if (!channelId) {
      throw new AppError('Channel ID required', 400);
    }

    // Get channel and check if user has access
    const channelResult = await query(
      `SELECT c.*, cm.user_id as "isMember"
       FROM channels c
       LEFT JOIN channel_members cm ON c.id = cm.channel_id AND cm.user_id = $2
       WHERE c.id = $1`,
      [channelId, req.user.id]
    );

    if (channelResult.rows.length === 0) {
      throw new AppError('Channel not found', 404);
    }

    const channel = channelResult.rows[0];

    // If channel is private, user must be a member
    if (channel.is_private && !channel.isMember) {
      throw new AppError('Access denied to this private channel', 403);
    }

    // Check workspace access
    const workspaceResult = await query(
      `SELECT role FROM workspace_members
       WHERE workspace_id = $1 AND user_id = $2 AND deleted_at IS NULL`,
      [channel.workspace_id, req.user.id]
    );

    if (workspaceResult.rows.length === 0) {
      throw new AppError('Access denied to this workspace', 403);
    }

    req.channelId = channelId;
    req.workspaceId = channel.workspace_id;
    next();
  } catch (error) {
    next(error);
  }
};

export const requireRole = (allowedRoles: string[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      if (!req.user || !req.workspaceId) {
        throw new AppError('Authentication required', 401);
      }

      const result = await query(
        `SELECT role FROM workspace_members
         WHERE workspace_id = $1 AND user_id = $2 AND deleted_at IS NULL`,
        [req.workspaceId, req.user.id]
      );

      if (result.rows.length === 0) {
        throw new AppError('Access denied', 403);
      }

      const { role } = result.rows[0];

      if (!allowedRoles.includes(role)) {
        throw new AppError('Insufficient permissions', 403);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};
