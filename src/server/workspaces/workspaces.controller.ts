import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler.js';
import * as workspaceService from './workspaces.service.js';

export const createWorkspace = asyncHandler(async (req: Request, res: Response) => {
  const { name, domain } = req.body;

  if (!name) {
    return res.status(400).json({
      success: false,
      error: 'Workspace name is required',
    });
  }

  const workspace = await workspaceService.createWorkspace(
    name,
    req.user!.id,
    domain
  );

  res.status(201).json({
    success: true,
    data: { workspace },
  });
});

export const getUserWorkspaces = asyncHandler(async (req: Request, res: Response) => {
  const workspaces = await workspaceService.getUserWorkspaces(req.user!.id);

  res.json({
    success: true,
    data: { workspaces },
  });
});

export const getWorkspace = asyncHandler(async (req: Request, res: Response) => {
  const workspace = await workspaceService.getWorkspaceById(req.params.id);

  if (!workspace) {
    return res.status(404).json({
      success: false,
      error: 'Workspace not found',
    });
  }

  res.json({
    success: true,
    data: { workspace },
  });
});

export const getWorkspaceMembers = asyncHandler(async (req: Request, res: Response) => {
  const members = await workspaceService.getWorkspaceMembers(req.params.id);

  res.json({
    success: true,
    data: { members },
  });
});

export const inviteUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, role } = req.body;

  if (!email) {
    return res.status(400).json({
      success: false,
      error: 'Email is required',
    });
  }

  const result = await workspaceService.inviteUserToWorkspace(
    req.params.id,
    email,
    role || 'member'
  );

  res.json({
    success: true,
    message: result.message,
  });
});

export const updateMemberRole = asyncHandler(async (req: Request, res: Response) => {
  const { role } = req.body;

  if (!role) {
    return res.status(400).json({
      success: false,
      error: 'Role is required',
    });
  }

  await workspaceService.updateMemberRole(
    req.params.id,
    req.params.userId,
    role
  );

  res.json({
    success: true,
    message: 'Member role updated',
  });
});

export const removeMember = asyncHandler(async (req: Request, res: Response) => {
  await workspaceService.removeMemberFromWorkspace(
    req.params.id,
    req.params.userId
  );

  res.json({
    success: true,
    message: 'Member removed from workspace',
  });
});
