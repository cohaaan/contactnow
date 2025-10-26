import { query } from '../utils/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { Workspace, WorkspaceMember } from '../../shared/types.js';
import { v4 as uuidv4 } from 'uuid';

export const createWorkspace = async (
  name: string,
  userId: string,
  domain?: string
): Promise<Workspace> => {
  // Check if domain is already taken
  if (domain) {
    const existingDomain = await query(
      'SELECT id FROM workspaces WHERE domain = $1',
      [domain]
    );
    if (existingDomain.rows.length > 0) {
      throw new AppError('Domain already taken', 400);
    }
  }

  // Create workspace
  const workspaceResult = await query(
    `INSERT INTO workspaces (name, domain, plan_tier)
     VALUES ($1, $2, $3)
     RETURNING id, name, domain, plan_tier as "planTier", created_at as "createdAt"`,
    [name, domain, 'free']
  );

  const workspace = workspaceResult.rows[0];

  // Add creator as owner
  await query(
    `INSERT INTO workspace_members (workspace_id, user_id, role)
     VALUES ($1, $2, $3)`,
    [workspace.id, userId, 'owner']
  );

  // Create default channels
  const defaultChannels = ['general', 'random'];
  for (const channelName of defaultChannels) {
    const channelResult = await query(
      `INSERT INTO channels (workspace_id, name, created_by, is_private)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [workspace.id, channelName, userId, false]
    );

    // Add creator to channel
    await query(
      `INSERT INTO channel_members (channel_id, user_id)
       VALUES ($1, $2)`,
      [channelResult.rows[0].id, userId]
    );
  }

  return workspace;
};

export const getUserWorkspaces = async (userId: string): Promise<Workspace[]> => {
  const result = await query(
    `SELECT w.id, w.name, w.domain, w.plan_tier as "planTier", w.created_at as "createdAt"
     FROM workspaces w
     JOIN workspace_members wm ON w.id = wm.workspace_id
     WHERE wm.user_id = $1 AND wm.deleted_at IS NULL
     ORDER BY w.created_at DESC`,
    [userId]
  );

  return result.rows;
};

export const getWorkspaceById = async (workspaceId: string): Promise<Workspace | null> => {
  const result = await query(
    `SELECT id, name, domain, plan_tier as "planTier", created_at as "createdAt"
     FROM workspaces
     WHERE id = $1`,
    [workspaceId]
  );

  return result.rows[0] || null;
};

export const getWorkspaceMembers = async (
  workspaceId: string
): Promise<WorkspaceMember[]> => {
  const result = await query(
    `SELECT wm.workspace_id as "workspaceId", wm.user_id as "userId", wm.role,
            wm.joined_at as "joinedAt",
            u.id, u.email, u.display_name as "displayName", u.avatar_url as "avatarUrl",
            u.status_text as "statusText", u.status_emoji as "statusEmoji"
     FROM workspace_members wm
     JOIN users u ON wm.user_id = u.id
     WHERE wm.workspace_id = $1 AND wm.deleted_at IS NULL
     ORDER BY wm.joined_at ASC`,
    [workspaceId]
  );

  return result.rows.map(row => ({
    workspaceId: row.workspaceId,
    userId: row.userId,
    role: row.role,
    joinedAt: row.joinedAt,
    user: {
      id: row.id,
      email: row.email,
      displayName: row.displayName,
      avatarUrl: row.avatarUrl,
      statusText: row.statusText,
      statusEmoji: row.statusEmoji,
      timezone: 'UTC',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  }));
};

export const inviteUserToWorkspace = async (
  workspaceId: string,
  email: string,
  role: string = 'member'
): Promise<{ success: boolean; message: string }> => {
  // Check if user exists
  const userResult = await query('SELECT id FROM users WHERE email = $1', [email]);

  if (userResult.rows.length === 0) {
    // In a real app, send an email invitation
    return {
      success: true,
      message: 'Invitation email sent',
    };
  }

  const userId = userResult.rows[0].id;

  // Check if already a member
  const memberResult = await query(
    `SELECT user_id FROM workspace_members
     WHERE workspace_id = $1 AND user_id = $2 AND deleted_at IS NULL`,
    [workspaceId, userId]
  );

  if (memberResult.rows.length > 0) {
    throw new AppError('User is already a member of this workspace', 400);
  }

  // Add user to workspace
  await query(
    `INSERT INTO workspace_members (workspace_id, user_id, role)
     VALUES ($1, $2, $3)`,
    [workspaceId, userId, role]
  );

  // Add user to default public channels
  const channelsResult = await query(
    `SELECT id FROM channels
     WHERE workspace_id = $1 AND is_private = false AND archived_at IS NULL`,
    [workspaceId]
  );

  for (const channel of channelsResult.rows) {
    await query(
      `INSERT INTO channel_members (channel_id, user_id)
       VALUES ($1, $2)
       ON CONFLICT DO NOTHING`,
      [channel.id, userId]
    );
  }

  return {
    success: true,
    message: 'User added to workspace',
  };
};

export const updateMemberRole = async (
  workspaceId: string,
  userId: string,
  newRole: string
): Promise<void> => {
  const validRoles = ['owner', 'admin', 'member', 'guest'];
  if (!validRoles.includes(newRole)) {
    throw new AppError('Invalid role', 400);
  }

  await query(
    `UPDATE workspace_members
     SET role = $3
     WHERE workspace_id = $1 AND user_id = $2`,
    [workspaceId, userId, newRole]
  );
};

export const removeMemberFromWorkspace = async (
  workspaceId: string,
  userId: string
): Promise<void> => {
  // Soft delete - mark as deleted
  await query(
    `UPDATE workspace_members
     SET deleted_at = CURRENT_TIMESTAMP
     WHERE workspace_id = $1 AND user_id = $2`,
    [workspaceId, userId]
  );
};
