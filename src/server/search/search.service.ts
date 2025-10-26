import { query } from '../utils/db.js';
import { SearchResult } from '../../shared/types.js';

export const searchMessages = async (
  workspaceId: string,
  userId: string,
  searchQuery: string,
  filters?: {
    channelId?: string;
    fromUserId?: string;
    hasLink?: boolean;
    hasFile?: boolean;
    beforeDate?: Date;
    afterDate?: Date;
  }
): Promise<SearchResult[]> => {
  let sql = `
    SELECT m.id, m.channel_id as "channelId", m.user_id as "userId", m.text,
           m.created_at as "createdAt", m.updated_at as "updatedAt",
           c.name as "channelName", c.workspace_id as "workspaceId",
           u.display_name as "userName", u.avatar_url as "userAvatar",
           ts_rank(m.search_vector, plainto_tsquery('english', $1)) as relevance
    FROM messages m
    JOIN channels c ON m.channel_id = c.id
    JOIN users u ON m.user_id = u.id
    WHERE c.workspace_id = $2
      AND m.deleted_at IS NULL
      AND m.search_vector @@ plainto_tsquery('english', $1)
  `;

  const params: any[] = [searchQuery, workspaceId];
  let paramCount = 2;

  if (filters?.channelId) {
    sql += ` AND m.channel_id = $${++paramCount}`;
    params.push(filters.channelId);
  }

  if (filters?.fromUserId) {
    sql += ` AND m.user_id = $${++paramCount}`;
    params.push(filters.fromUserId);
  }

  if (filters?.hasLink) {
    sql += ` AND m.text ~ 'https?://'`;
  }

  if (filters?.hasFile) {
    sql += ` AND EXISTS (SELECT 1 FROM message_files WHERE message_id = m.id)`;
  }

  if (filters?.beforeDate) {
    sql += ` AND m.created_at < $${++paramCount}`;
    params.push(filters.beforeDate);
  }

  if (filters?.afterDate) {
    sql += ` AND m.created_at > $${++paramCount}`;
    params.push(filters.afterDate);
  }

  sql += ` ORDER BY relevance DESC, m.created_at DESC LIMIT 50`;

  const result = await query(sql, params);

  return result.rows.map(row => ({
    type: 'message' as const,
    item: {
      id: row.id,
      channelId: row.channelId,
      userId: row.userId,
      text: row.text,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      user: {
        id: row.userId,
        email: '',
        displayName: row.userName,
        avatarUrl: row.userAvatar,
        timezone: 'UTC',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      reactions: [],
    },
    relevance: parseFloat(row.relevance),
    context: `in #${row.channelName}`,
  }));
};

export const searchFiles = async (
  workspaceId: string,
  searchQuery: string
): Promise<SearchResult[]> => {
  const result = await query(
    `SELECT f.id, f.workspace_id as "workspaceId", f.filename, f.mime_type as "mimeType",
            f.size_bytes as "sizeBytes", f.created_at as "createdAt",
            u.display_name as "userName", u.avatar_url as "userAvatar"
     FROM files f
     JOIN users u ON f.uploaded_by = u.id
     WHERE f.workspace_id = $1 AND f.filename ILIKE $2
     ORDER BY f.created_at DESC
     LIMIT 50`,
    [workspaceId, `%${searchQuery}%`]
  );

  return result.rows.map(row => ({
    type: 'file' as const,
    item: {
      id: row.id,
      workspaceId: row.workspaceId,
      uploadedBy: row.userId,
      filename: row.filename,
      mimeType: row.mimeType,
      sizeBytes: row.sizeBytes,
      s3Key: '',
      createdAt: row.createdAt,
    },
    relevance: 1,
    context: `uploaded by ${row.userName}`,
  }));
};

export const searchUsers = async (
  workspaceId: string,
  searchQuery: string
): Promise<SearchResult[]> => {
  const result = await query(
    `SELECT u.id, u.email, u.display_name as "displayName", u.avatar_url as "avatarUrl",
            u.status_text as "statusText", u.status_emoji as "statusEmoji"
     FROM users u
     JOIN workspace_members wm ON u.id = wm.user_id
     WHERE wm.workspace_id = $1
       AND wm.deleted_at IS NULL
       AND (u.display_name ILIKE $2 OR u.email ILIKE $2)
     ORDER BY u.display_name ASC
     LIMIT 20`,
    [workspaceId, `%${searchQuery}%`]
  );

  return result.rows.map(row => ({
    type: 'user' as const,
    item: {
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
    relevance: 1,
  }));
};
