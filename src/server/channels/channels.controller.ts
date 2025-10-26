import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as channelService from './channels.service.js';

export const createChannel = asyncHandler(async (req: Request, res: Response) => {
  const { name, topic, description, isPrivate } = req.body;

  if (!name) {
    return res.status(400).json({
      success: false,
      error: 'Channel name is required',
    });
  }

  const channel = await channelService.createChannel(
    req.params.wid,
    name,
    req.user!.id,
    isPrivate || false,
    topic,
    description
  );

  res.status(201).json({
    success: true,
    data: { channel },
  });
});

export const getWorkspaceChannels = asyncHandler(
  async (req: Request, res: Response) => {
    const channels = await channelService.getWorkspaceChannels(
      req.params.wid,
      req.user!.id
    );

    res.json({
      success: true,
      data: { channels },
    });
  }
);

export const getChannel = asyncHandler(async (req: Request, res: Response) => {
  const channel = await channelService.getChannelById(req.params.id);

  if (!channel) {
    return res.status(404).json({
      success: false,
      error: 'Channel not found',
    });
  }

  res.json({
    success: true,
    data: { channel },
  });
});

export const joinChannel = asyncHandler(async (req: Request, res: Response) => {
  await channelService.joinChannel(req.params.id, req.user!.id);

  res.json({
    success: true,
    message: 'Joined channel successfully',
  });
});

export const leaveChannel = asyncHandler(async (req: Request, res: Response) => {
  await channelService.leaveChannel(req.params.id, req.user!.id);

  res.json({
    success: true,
    message: 'Left channel successfully',
  });
});

export const updateChannel = asyncHandler(async (req: Request, res: Response) => {
  const { topic, description, name } = req.body;

  await channelService.updateChannel(req.params.id, {
    topic,
    description,
    name,
  });

  res.json({
    success: true,
    message: 'Channel updated successfully',
  });
});

export const archiveChannel = asyncHandler(async (req: Request, res: Response) => {
  await channelService.archiveChannel(req.params.id);

  res.json({
    success: true,
    message: 'Channel archived successfully',
  });
});

export const getChannelMembers = asyncHandler(async (req: Request, res: Response) => {
  const members = await channelService.getChannelMembers(req.params.id);

  res.json({
    success: true,
    data: { members },
  });
});

export const removeMember = asyncHandler(async (req: Request, res: Response) => {
  await channelService.removeChannelMember(req.params.id, req.params.userId);

  res.json({
    success: true,
    message: 'Member removed from channel',
  });
});

export const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  await channelService.updateLastRead(req.params.id, req.user!.id);

  res.json({
    success: true,
    message: 'Channel marked as read',
  });
});
