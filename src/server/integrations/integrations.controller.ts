import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as integrationsService from './integrations.service.js';

export const createWebhook = asyncHandler(async (req: Request, res: Response) => {
  const { appName } = req.body;

  if (!appName) {
    return res.status(400).json({
      success: false,
      error: 'App name is required',
    });
  }

  const webhook = await integrationsService.createWebhook(
    req.params.workspaceId,
    req.user!.id,
    appName
  );

  res.status(201).json({
    success: true,
    data: { webhook },
  });
});

export const handleWebhook = asyncHandler(async (req: Request, res: Response) => {
  const result = await integrationsService.handleIncomingWebhook(
    req.params.token,
    req.body
  );

  res.json(result);
});

export const createSlashCommand = asyncHandler(async (req: Request, res: Response) => {
  const { command, url, description } = req.body;

  if (!command || !url) {
    return res.status(400).json({
      success: false,
      error: 'Command and URL are required',
    });
  }

  const slashCommand = await integrationsService.createSlashCommand(
    req.params.workspaceId,
    req.user!.id,
    command,
    url,
    description
  );

  res.status(201).json({
    success: true,
    data: { slashCommand },
  });
});

export const executeSlashCommand = asyncHandler(
  async (req: Request, res: Response) => {
    const { command, channelId, text } = req.body;

    const result = await integrationsService.executeSlashCommand(
      req.params.workspaceId,
      command,
      req.user!.id,
      channelId,
      text
    );

    res.json(result);
  }
);
