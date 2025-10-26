import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as fileService from './files.service.js';
import multer from 'multer';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE || '104857600'), // 100MB
  },
});

export const uploadMiddleware = upload.single('file');

export const uploadFile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      error: 'No file provided',
    });
  }

  const { workspaceId } = req.body;

  if (!workspaceId) {
    return res.status(400).json({
      success: false,
      error: 'Workspace ID is required',
    });
  }

  const file = await fileService.uploadFileToWorkspace(
    workspaceId,
    req.user!.id,
    req.file
  );

  res.status(201).json({
    success: true,
    data: { file },
  });
});

export const getFileDownloadUrl = asyncHandler(
  async (req: Request, res: Response) => {
    const url = await fileService.getFileDownloadUrl(req.params.id);

    res.json({
      success: true,
      data: { url },
    });
  }
);

export const deleteFile = asyncHandler(async (req: Request, res: Response) => {
  await fileService.deleteFileFromWorkspace(req.params.id, req.user!.id);

  res.json({
    success: true,
    message: 'File deleted successfully',
  });
});
