import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as presenceService from './presence.service.js';

export const updatePresence = asyncHandler(async (req: Request, res: Response) => {
  const { status, activeChannelId } = req.body;

  if (!status || !['active', 'away', 'dnd'].includes(status)) {
    return res.status(400).json({
      success: false,
      error: 'Valid status is required (active, away, dnd)',
    });
  }

  await presenceService.updatePresence(
    req.user!.id,
    req.params.workspaceId,
    status,
    activeChannelId
  );

  res.json({
    success: true,
    message: 'Presence updated',
  });
});

export const getUserPresence = asyncHandler(async (req: Request, res: Response) => {
  const presence = await presenceService.getUserPresence(
    req.params.userId,
    req.params.workspaceId
  );

  res.json({
    success: true,
    data: { presence },
  });
});

export const getWorkspacePresences = asyncHandler(
  async (req: Request, res: Response) => {
    const presences = await presenceService.getWorkspacePresences(
      req.params.workspaceId
    );

    res.json({
      success: true,
      data: { presences },
    });
  }
);
