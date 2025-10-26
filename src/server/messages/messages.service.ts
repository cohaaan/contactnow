import { query } from '../utils/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { Message, Reaction } from '../../shared/types.js';

export const createMessage = async (
  channelId: string,
  userId: string,
  text: string,
  parentMessageId?: string
): Promise<Message> => {
  // Create message
  const result = await query(
    `INSERT INTO messages (channel_id, user_id, text, parent_message_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id, channel_id as "channelId", user_id as "userId",
               parent_message_id as "parentMessageId", text,
               created_at as "createdAt", updated_at as "updatedAt", metadata`,
    [channelId, userId, text, parentMessageId || null]
  );

  const message = result.rows[0];

  // If this is a thread reply, update thread info
  if (parentMessageId) {
    await query(
      `INSERT INTO threads (channel_id, parent_message_id, reply_count, last_reply_at, participants)
       VALUES ($1, $2, 1, CURRENT_TIMESTAMP, $3)
       ON CONFLICT (parent_message_id) DO UPDATE SET
         reply_count = threads.reply_count + 1,
         last_reply_at = CURRENT_TIMESTAMP,
         participants = threads.participants || $3`,
      [channelId, parentMessageId, JSON.stringify([userId])]
    );
  }

  // Parse and create mentions
  await parseMentions(message.id, text);

  // Get full message with user info
  return await getMessageById(message.id);
};

export const getMessages = async (
  channelId: string,
  limit: number = 50,
  before?: string
): Promise<{ messages: Message[]; hasMore: boolean }> => {
  let sql = `
    SELECT m.id, m.channel_id as "channelId", m.user_id as "userId",
           m.parent_message_id as "parentMessageId", m.text,
           m.created_at as "createdAt", m.updated_at as "updatedAt", m.metadata,
           u.id as "user.id", u.email as "user.email",
           u.display_name as "user.displayName", u.avatar_url as "user.avatarUrl",
           t.reply_count as "replyCount", t.last_reply_at as "lastReplyAt"
    FROM messages m
    JOIN users u ON m.user_id = u.id
    LEFT JOIN threads t ON m.id = t.parent_message_id
    WHERE m.channel_id = $1 AND m.deleted_at IS NULL AND m.parent_message_id IS NULL
  `;

  const params: any[] = [channelId];

  if (before) {
    sql += ` AND m.created_at < (SELECT created_at FROM messages WHERE id = $2)`;
    params.push(before);
  }

  sql += ` ORDER BY m.created_at DESC LIMIT $${params.length + 1}`;
  params.push(limit + 1);

  const result = await query(sql, params);

  const hasMore = result.rows.length > limit;
  const messages = result.rows.slice(0, limit).map(row => ({
    id: row.id,
    channelId: row.channelId,
    userId: row.userId,
    parentMessageId: row.parentMessageId,
    text: row.text,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    metadata: row.metadata,
    replyCount: row.replyCount || 0,
    lastReplyAt: row.lastReplyAt,
    user: {
      id: row['user.id'],
      email: row['user.email'],
      displayName: row['user.displayName'],
      avatarUrl: row['user.avatarUrl'],
      timezone: 'UTC',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    reactions: [],
  }));

  // Get reactions for these messages
  if (messages.length > 0) {
    const messageIds = messages.map(m => m.id);
    const reactions = await getReactionsForMessages(messageIds);

    messages.forEach(message => {
      message.reactions = reactions.filter(r => r.messageId === message.id);
    });
  }

  return { messages: messages.reverse(), hasMore };
};

export const getMessageById = async (messageId: string): Promise<Message> => {
  const result = await query(
    `SELECT m.id, m.channel_id as "channelId", m.user_id as "userId",
            m.parent_message_id as "parentMessageId", m.text,
            m.created_at as "createdAt", m.updated_at as "updatedAt", m.metadata,
            u.id as "user.id", u.email as "user.email",
            u.display_name as "user.displayName", u.avatar_url as "user.avatarUrl"
     FROM messages m
     JOIN users u ON m.user_id = u.id
     WHERE m.id = $1 AND m.deleted_at IS NULL`,
    [messageId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Message not found', 404);
  }

  const row = result.rows[0];
  return {
    id: row.id,
    channelId: row.channelId,
    userId: row.userId,
    parentMessageId: row.parentMessageId,
    text: row.text,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    metadata: row.metadata,
    user: {
      id: row['user.id'],
      email: row['user.email'],
      displayName: row['user.displayName'],
      avatarUrl: row['user.avatarUrl'],
      timezone: 'UTC',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    reactions: await getReactionsForMessages([row.id]),
  };
};

export const updateMessage = async (
  messageId: string,
  userId: string,
  text: string
): Promise<Message> => {
  // Check ownership
  const existing = await query(
    `SELECT user_id, created_at FROM messages WHERE id = $1`,
    [messageId]
  );

  if (existing.rows.length === 0) {
    throw new AppError('Message not found', 404);
  }

  if (existing.rows[0].user_id !== userId) {
    throw new AppError('You can only edit your own messages', 403);
  }

  // Check if message is within 24 hours
  const createdAt = new Date(existing.rows[0].created_at);
  const hoursSinceCreation = (Date.now() - createdAt.getTime()) / (1000 * 60 * 60);

  if (hoursSinceCreation > 24) {
    throw new AppError('Cannot edit messages older than 24 hours', 403);
  }

  await query(
    `UPDATE messages SET text = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
    [text, messageId]
  );

  return await getMessageById(messageId);
};

export const deleteMessage = async (
  messageId: string,
  userId: string
): Promise<void> => {
  const existing = await query(
    `SELECT user_id FROM messages WHERE id = $1`,
    [messageId]
  );

  if (existing.rows.length === 0) {
    throw new AppError('Message not found', 404);
  }

  if (existing.rows[0].user_id !== userId) {
    throw new AppError('You can only delete your own messages', 403);
  }

  // Soft delete
  await query(
    `UPDATE messages SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1`,
    [messageId]
  );
};

export const addReaction = async (
  messageId: string,
  userId: string,
  emoji: string
): Promise<Reaction> => {
  const result = await query(
    `INSERT INTO reactions (message_id, user_id, emoji)
     VALUES ($1, $2, $3)
     ON CONFLICT (message_id, user_id, emoji) DO NOTHING
     RETURNING id, message_id as "messageId", user_id as "userId", emoji, created_at as "createdAt"`,
    [messageId, userId, emoji]
  );

  if (result.rows.length === 0) {
    // Already exists
    const existing = await query(
      `SELECT id, message_id as "messageId", user_id as "userId", emoji, created_at as "createdAt"
       FROM reactions WHERE message_id = $1 AND user_id = $2 AND emoji = $3`,
      [messageId, userId, emoji]
    );
    return existing.rows[0];
  }

  return result.rows[0];
};

export const removeReaction = async (
  messageId: string,
  userId: string,
  emoji: string
): Promise<void> => {
  await query(
    `DELETE FROM reactions WHERE message_id = $1 AND user_id = $2 AND emoji = $3`,
    [messageId, userId, emoji]
  );
};

export const getReactionsForMessages = async (
  messageIds: string[]
): Promise<Reaction[]> => {
  if (messageIds.length === 0) return [];

  const result = await query(
    `SELECT r.id, r.message_id as "messageId", r.user_id as "userId", r.emoji, r.created_at as "createdAt",
            u.display_name as "user.displayName", u.avatar_url as "user.avatarUrl"
     FROM reactions r
     JOIN users u ON r.user_id = u.id
     WHERE r.message_id = ANY($1)
     ORDER BY r.created_at ASC`,
    [messageIds]
  );

  return result.rows.map(row => ({
    id: row.id,
    messageId: row.messageId,
    userId: row.userId,
    emoji: row.emoji,
    createdAt: row.createdAt,
    user: {
      id: row.userId,
      email: '',
      displayName: row['user.displayName'],
      avatarUrl: row['user.avatarUrl'],
      timezone: 'UTC',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  }));
};

export const getThreadReplies = async (
  parentMessageId: string
): Promise<Message[]> => {
  const result = await query(
    `SELECT m.id, m.channel_id as "channelId", m.user_id as "userId",
            m.parent_message_id as "parentMessageId", m.text,
            m.created_at as "createdAt", m.updated_at as "updatedAt", m.metadata,
            u.id as "user.id", u.email as "user.email",
            u.display_name as "user.displayName", u.avatar_url as "user.avatarUrl"
     FROM messages m
     JOIN users u ON m.user_id = u.id
     WHERE m.parent_message_id = $1 AND m.deleted_at IS NULL
     ORDER BY m.created_at ASC`,
    [parentMessageId]
  );

  return result.rows.map(row => ({
    id: row.id,
    channelId: row.channelId,
    userId: row.userId,
    parentMessageId: row.parentMessageId,
    text: row.text,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    metadata: row.metadata,
    user: {
      id: row['user.id'],
      email: row['user.email'],
      displayName: row['user.displayName'],
      avatarUrl: row['user.avatarUrl'],
      timezone: 'UTC',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    reactions: [],
  }));
};

export const pinMessage = async (
  channelId: string,
  messageId: string,
  userId: string
): Promise<void> => {
  // Check pin limit (100 per channel)
  const count = await query(
    `SELECT COUNT(*) FROM pins WHERE channel_id = $1`,
    [channelId]
  );

  if (parseInt(count.rows[0].count) >= 100) {
    throw new AppError('Channel has reached maximum number of pins (100)', 400);
  }

  await query(
    `INSERT INTO pins (channel_id, message_id, pinned_by)
     VALUES ($1, $2, $3)
     ON CONFLICT (channel_id, message_id) DO NOTHING`,
    [channelId, messageId, userId]
  );
};

export const unpinMessage = async (
  channelId: string,
  messageId: string
): Promise<void> => {
  await query(
    `DELETE FROM pins WHERE channel_id = $1 AND message_id = $2`,
    [channelId, messageId]
  );
};

export const getPinnedMessages = async (channelId: string): Promise<Message[]> => {
  const result = await query(
    `SELECT m.id, m.channel_id as "channelId", m.user_id as "userId", m.text,
            m.created_at as "createdAt", m.updated_at as "updatedAt",
            u.display_name as "user.displayName", u.avatar_url as "user.avatarUrl",
            p.pinned_at as "pinnedAt"
     FROM pins p
     JOIN messages m ON p.message_id = m.id
     JOIN users u ON m.user_id = u.id
     WHERE p.channel_id = $1 AND m.deleted_at IS NULL
     ORDER BY p.pinned_at DESC`,
    [channelId]
  );

  return result.rows.map(row => ({
    id: row.id,
    channelId: row.channelId,
    userId: row.userId,
    text: row.text,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    user: {
      id: row.userId,
      email: '',
      displayName: row['user.displayName'],
      avatarUrl: row['user.avatarUrl'],
      timezone: 'UTC',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    reactions: [],
  }));
};

const parseMentions = async (messageId: string, text: string): Promise<void> => {
  // Parse @mentions, @channel, @here, @everyone
  const mentionRegex = /@(\w+)/g;
  const matches = text.matchAll(mentionRegex);

  for (const match of matches) {
    const mention = match[1];

    if (['channel', 'here', 'everyone'].includes(mention.toLowerCase())) {
      // System mentions
      await query(
        `INSERT INTO mentions (message_id, mentioned_user_id, mention_type)
         VALUES ($1, $1, $2)`,
        [messageId, mention.toLowerCase()]
      );
    } else {
      // User mention - find user by display name or email
      const userResult = await query(
        `SELECT id FROM users WHERE display_name ILIKE $1 OR email ILIKE $1`,
        [mention]
      );

      if (userResult.rows.length > 0) {
        await query(
          `INSERT INTO mentions (message_id, mentioned_user_id, mention_type)
           VALUES ($1, $2, 'user')`,
          [messageId, userResult.rows[0].id]
        );
      }
    }
  }
};
