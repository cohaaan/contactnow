import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as userService from './users.service.js';
import multer from 'multer';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB for avatars
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  },
});

export const uploadMiddleware = upload.single('avatar');

export const updateUser = asyncHandler(async (req: Request, res: Response) => {
  const { displayName, statusText, statusEmoji, statusExpiry, timezone } = req.body;

  await userService.updateUser(req.params.id, {
    displayName,
    statusText,
    statusEmoji,
    statusExpiry: statusExpiry ? new Date(statusExpiry) : undefined,
    timezone,
  });

  res.json({
    success: true,
    message: 'User updated successfully',
  });
});

export const uploadAvatar = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      error: 'No file provided',
    });
  }

  const avatarUrl = await userService.uploadAvatar(req.user!.id, req.file);

  res.json({
    success: true,
    data: { avatarUrl },
  });
});

export const getWorkspaceUsers = asyncHandler(async (req: Request, res: Response) => {
  const users = await userService.getWorkspaceUsers(req.params.workspaceId);

  res.json({
    success: true,
    data: { users },
  });
});

export const getUserPreferences = asyncHandler(async (req: Request, res: Response) => {
  const preferences = await userService.getUserPreferences(
    req.user!.id,
    req.params.workspaceId
  );

  res.json({
    success: true,
    data: { preferences },
  });
});

export const updateUserPreferences = asyncHandler(
  async (req: Request, res: Response) => {
    const { theme, notificationSettings, sidebarPreferences } = req.body;

    await userService.updateUserPreferences(req.user!.id, req.params.workspaceId, {
      theme,
      notificationSettings,
      sidebarPreferences,
    });

    res.json({
      success: true,
      message: 'Preferences updated successfully',
    });
  }
);
