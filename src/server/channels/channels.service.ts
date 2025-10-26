import { query } from '../utils/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { Channel } from '../../shared/types.js';

export const createChannel = async (
  workspaceId: string,
  name: string,
  userId: string,
  isPrivate: boolean = false,
  topic?: string,
  description?: string
): Promise<Channel> => {
  // Validate channel name (lowercase, no spaces)
  const cleanName = name.toLowerCase().replace(/\s+/g, '-');

  // Check if channel name exists in workspace
  const existing = await query(
    `SELECT id FROM channels WHERE workspace_id = $1 AND name = $2`,
    [workspaceId, cleanName]
  );

  if (existing.rows.length > 0) {
    throw new AppError('Channel name already exists in this workspace', 400);
  }

  // Create channel
  const result = await query(
    `INSERT INTO channels (workspace_id, name, topic, description, is_private, created_by)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, workspace_id as "workspaceId", name, topic, description,
               is_private as "isPrivate", created_by as "createdBy", created_at as "createdAt"`,
    [workspaceId, cleanName, topic, description, isPrivate, userId]
  );

  const channel = result.rows[0];

  // Add creator as member
  await query(
    `INSERT INTO channel_members (channel_id, user_id)
     VALUES ($1, $2)`,
    [channel.id, userId]
  );

  return channel;
};

export const getWorkspaceChannels = async (
  workspaceId: string,
  userId: string
): Promise<Channel[]> => {
  const result = await query(
    `SELECT c.id, c.workspace_id as "workspaceId", c.name, c.topic, c.description,
            c.is_private as "isPrivate", c.created_by as "createdBy", c.created_at as "createdAt",
            c.archived_at as "archivedAt",
            cm.user_id as "isMember",
            COUNT(DISTINCT m.id) FILTER (WHERE m.created_at > COALESCE(cm.last_read_at, '1970-01-01')) as "unreadCount"
     FROM channels c
     LEFT JOIN channel_members cm ON c.id = cm.channel_id AND cm.user_id = $2
     LEFT JOIN messages m ON c.id = m.channel_id AND m.deleted_at IS NULL
     WHERE c.workspace_id = $1 AND c.archived_at IS NULL
       AND (c.is_private = false OR cm.user_id IS NOT NULL)
     GROUP BY c.id, cm.user_id, cm.last_read_at
     ORDER BY c.created_at ASC`,
    [workspaceId, userId]
  );

  return result.rows.map(row => ({
    id: row.id,
    workspaceId: row.workspaceId,
    name: row.name,
    topic: row.topic,
    description: row.description,
    isPrivate: row.isPrivate,
    createdBy: row.createdBy,
    createdAt: row.createdAt,
    archivedAt: row.archivedAt,
    unreadCount: parseInt(row.unreadCount) || 0,
  }));
};

export const getChannelById = async (channelId: string): Promise<Channel | null> => {
  const result = await query(
    `SELECT id, workspace_id as "workspaceId", name, topic, description,
            is_private as "isPrivate", created_by as "createdBy",
            created_at as "createdAt", archived_at as "archivedAt"
     FROM channels
     WHERE id = $1`,
    [channelId]
  );

  return result.rows[0] || null;
};

export const joinChannel = async (channelId: string, userId: string): Promise<void> => {
  // Check if channel exists and is not private
  const channel = await getChannelById(channelId);
  if (!channel) {
    throw new AppError('Channel not found', 404);
  }

  if (channel.isPrivate) {
    throw new AppError('Cannot join private channel without invitation', 403);
  }

  // Add user to channel
  await query(
    `INSERT INTO channel_members (channel_id, user_id)
     VALUES ($1, $2)
     ON CONFLICT (channel_id, user_id) DO NOTHING`,
    [channelId, userId]
  );
};

export const leaveChannel = async (channelId: string, userId: string): Promise<void> => {
  await query(
    `DELETE FROM channel_members
     WHERE channel_id = $1 AND user_id = $2`,
    [channelId, userId]
  );
};

export const updateChannel = async (
  channelId: string,
  updates: { topic?: string; description?: string; name?: string }
): Promise<void> => {
  const fields: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (updates.topic !== undefined) {
    fields.push(`topic = $${paramCount++}`);
    values.push(updates.topic);
  }

  if (updates.description !== undefined) {
    fields.push(`description = $${paramCount++}`);
    values.push(updates.description);
  }

  if (updates.name !== undefined) {
    const cleanName = updates.name.toLowerCase().replace(/\s+/g, '-');
    fields.push(`name = $${paramCount++}`);
    values.push(cleanName);
  }

  if (fields.length === 0) return;

  values.push(channelId);

  await query(
    `UPDATE channels SET ${fields.join(', ')} WHERE id = $${paramCount}`,
    values
  );
};

export const archiveChannel = async (channelId: string): Promise<void> => {
  await query(
    `UPDATE channels SET archived_at = CURRENT_TIMESTAMP WHERE id = $1`,
    [channelId]
  );
};

export const getChannelMembers = async (channelId: string) => {
  const result = await query(
    `SELECT u.id, u.email, u.display_name as "displayName", u.avatar_url as "avatarUrl",
            cm.joined_at as "joinedAt", cm.notification_level as "notificationLevel"
     FROM channel_members cm
     JOIN users u ON cm.user_id = u.id
     WHERE cm.channel_id = $1
     ORDER BY cm.joined_at ASC`,
    [channelId]
  );

  return result.rows;
};

export const removeChannelMember = async (
  channelId: string,
  userId: string
): Promise<void> => {
  await query(
    `DELETE FROM channel_members WHERE channel_id = $1 AND user_id = $2`,
    [channelId, userId]
  );
};

export const updateLastRead = async (channelId: string, userId: string): Promise<void> => {
  await query(
    `UPDATE channel_members
     SET last_read_at = CURRENT_TIMESTAMP
     WHERE channel_id = $1 AND user_id = $2`,
    [channelId, userId]
  );
};
