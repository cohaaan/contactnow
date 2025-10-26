import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as messageService from './messages.service.js';

export const createMessage = asyncHandler(async (req: Request, res: Response) => {
  const { text, parentMessageId } = req.body;
  const channelId = req.params.channelId || req.params.id;

  if (!text || text.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Message text is required',
    });
  }

  const message = await messageService.createMessage(
    channelId,
    req.user!.id,
    text,
    parentMessageId
  );

  res.status(201).json({
    success: true,
    data: { message },
  });
});

export const getMessages = asyncHandler(async (req: Request, res: Response) => {
  const channelId = req.params.channelId || req.params.id;
  const limit = parseInt(req.query.limit as string) || 50;
  const before = req.query.before as string;

  const result = await messageService.getMessages(channelId, limit, before);

  res.json({
    success: true,
    data: result,
  });
});

export const updateMessage = asyncHandler(async (req: Request, res: Response) => {
  const { text } = req.body;

  if (!text || text.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Message text is required',
    });
  }

  const message = await messageService.updateMessage(
    req.params.id,
    req.user!.id,
    text
  );

  res.json({
    success: true,
    data: { message },
  });
});

export const deleteMessage = asyncHandler(async (req: Request, res: Response) => {
  await messageService.deleteMessage(req.params.id, req.user!.id);

  res.json({
    success: true,
    message: 'Message deleted successfully',
  });
});

export const addReaction = asyncHandler(async (req: Request, res: Response) => {
  const { emoji } = req.body;

  if (!emoji) {
    return res.status(400).json({
      success: false,
      error: 'Emoji is required',
    });
  }

  const reaction = await messageService.addReaction(
    req.params.id,
    req.user!.id,
    emoji
  );

  res.json({
    success: true,
    data: { reaction },
  });
});

export const removeReaction = asyncHandler(async (req: Request, res: Response) => {
  await messageService.removeReaction(
    req.params.id,
    req.user!.id,
    req.params.emoji
  );

  res.json({
    success: true,
    message: 'Reaction removed',
  });
});

export const getThreadReplies = asyncHandler(async (req: Request, res: Response) => {
  const replies = await messageService.getThreadReplies(req.params.id);

  res.json({
    success: true,
    data: { replies },
  });
});

export const pinMessage = asyncHandler(async (req: Request, res: Response) => {
  await messageService.pinMessage(
    req.channelId!,
    req.params.id,
    req.user!.id
  );

  res.json({
    success: true,
    message: 'Message pinned',
  });
});

export const unpinMessage = asyncHandler(async (req: Request, res: Response) => {
  await messageService.unpinMessage(req.channelId!, req.params.id);

  res.json({
    success: true,
    message: 'Message unpinned',
  });
});

export const getPinnedMessages = asyncHandler(async (req: Request, res: Response) => {
  const messages = await messageService.getPinnedMessages(req.params.id);

  res.json({
    success: true,
    data: { messages },
  });
});
