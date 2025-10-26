import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as dmService from './dm.service.js';

export const createOrGetDMGroup = asyncHandler(async (req: Request, res: Response) => {
  const { userIds, workspaceId } = req.body;

  if (!userIds || !Array.isArray(userIds)) {
    return res.status(400).json({
      success: false,
      error: 'User IDs array is required',
    });
  }

  // Add current user to the list if not already included
  const allUserIds = [...new Set([...userIds, req.user!.id])];

  const group = await dmService.createOrGetDMGroup(workspaceId, allUserIds);

  res.json({
    success: true,
    data: { group },
  });
});

export const getUserDMGroups = asyncHandler(async (req: Request, res: Response) => {
  const groups = await dmService.getUserDMGroups(
    req.user!.id,
    req.params.workspaceId
  );

  res.json({
    success: true,
    data: { groups },
  });
});

export const createDMMessage = asyncHandler(async (req: Request, res: Response) => {
  const { text } = req.body;

  if (!text || text.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Message text is required',
    });
  }

  const message = await dmService.createDMMessage(
    req.params.groupId,
    req.user!.id,
    text
  );

  res.status(201).json({
    success: true,
    data: { message },
  });
});

export const getDMMessages = asyncHandler(async (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string) || 50;
  const before = req.query.before as string;

  const result = await dmService.getDMMessages(req.params.groupId, limit, before);

  res.json({
    success: true,
    data: result,
  });
});
