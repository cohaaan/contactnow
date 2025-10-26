import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as searchService from './search.service.js';

export const search = asyncHandler(async (req: Request, res: Response) => {
  const { q, workspace, type, channelId, fromUserId, hasLink, hasFile, beforeDate, afterDate } = req.query;

  if (!q || typeof q !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Search query is required',
    });
  }

  if (!workspace || typeof workspace !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Workspace ID is required',
    });
  }

  let results: any[] = [];

  if (!type || type === 'messages') {
    const messageResults = await searchService.searchMessages(
      workspace,
      req.user!.id,
      q,
      {
        channelId: channelId as string,
        fromUserId: fromUserId as string,
        hasLink: hasLink === 'true',
        hasFile: hasFile === 'true',
        beforeDate: beforeDate ? new Date(beforeDate as string) : undefined,
        afterDate: afterDate ? new Date(afterDate as string) : undefined,
      }
    );
    results.push(...messageResults);
  }

  if (!type || type === 'files') {
    const fileResults = await searchService.searchFiles(workspace, q);
    results.push(...fileResults);
  }

  if (!type || type === 'people') {
    const userResults = await searchService.searchUsers(workspace, q);
    results.push(...userResults);
  }

  // Sort by relevance
  results.sort((a, b) => b.relevance - a.relevance);

  res.json({
    success: true,
    data: { results },
  });
});
