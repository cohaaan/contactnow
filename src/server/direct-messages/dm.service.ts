import { query } from '../utils/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { DirectMessageGroup, DMMessage } from '../../shared/types.js';

export const createOrGetDMGroup = async (
  workspaceId: string,
  userIds: string[]
): Promise<DirectMessageGroup> => {
  if (userIds.length === 0 || userIds.length > 9) {
    throw new AppError('DM group must have between 1 and 9 users', 400);
  }

  // Check if a group with exactly these users already exists
  const existingGroup = await query(
    `SELECT dmg.id, dmg.workspace_id as "workspaceId", dmg.created_at as "createdAt"
     FROM direct_message_groups dmg
     WHERE dmg.workspace_id = $1
       AND (
         SELECT COUNT(*) FROM dm_group_members
         WHERE group_id = dmg.id
       ) = $2
       AND dmg.id IN (
         SELECT group_id
         FROM dm_group_members
         WHERE user_id = ANY($3)
         GROUP BY group_id
         HAVING COUNT(*) = $2
       )
     LIMIT 1`,
    [workspaceId, userIds.length, userIds]
  );

  if (existingGroup.rows.length > 0) {
    return existingGroup.rows[0];
  }

  // Create new DM group
  const groupResult = await query(
    `INSERT INTO direct_message_groups (workspace_id)
     VALUES ($1)
     RETURNING id, workspace_id as "workspaceId", created_at as "createdAt"`,
    [workspaceId]
  );

  const group = groupResult.rows[0];

  // Add members
  for (const userId of userIds) {
    await query(
      `INSERT INTO dm_group_members (group_id, user_id)
       VALUES ($1, $2)`,
      [group.id, userId]
    );
  }

  return group;
};

export const getUserDMGroups = async (
  userId: string,
  workspaceId: string
): Promise<DirectMessageGroup[]> => {
  const result = await query(
    `SELECT DISTINCT dmg.id, dmg.workspace_id as "workspaceId", dmg.created_at as "createdAt",
            (
              SELECT json_agg(json_build_object(
                'id', u.id,
                'displayName', u.display_name,
                'avatarUrl', u.avatar_url,
                'email', u.email
              ))
              FROM dm_group_members dgm
              JOIN users u ON dgm.user_id = u.id
              WHERE dgm.group_id = dmg.id AND u.id != $1
            ) as members,
            (
              SELECT COUNT(*) FROM dm_messages
              WHERE group_id = dmg.id AND deleted_at IS NULL
            ) as "messageCount"
     FROM direct_message_groups dmg
     JOIN dm_group_members dgm ON dmg.id = dgm.group_id
     WHERE dgm.user_id = $1 AND dmg.workspace_id = $2
     ORDER BY dmg.created_at DESC`,
    [userId, workspaceId]
  );

  return result.rows.map(row => ({
    id: row.id,
    workspaceId: row.workspaceId,
    createdAt: row.createdAt,
    members: row.members || [],
  }));
};

export const createDMMessage = async (
  groupId: string,
  userId: string,
  text: string,
  parentMessageId?: string
): Promise<DMMessage> => {
  const result = await query(
    `INSERT INTO dm_messages (group_id, user_id, text, parent_message_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id, group_id as "groupId", user_id as "userId",
               parent_message_id as "parentMessageId", text,
               created_at as "createdAt", updated_at as "updatedAt"`,
    [groupId, userId, text, parentMessageId || null]
  );

  return result.rows[0];
};

export const getDMMessages = async (
  groupId: string,
  limit: number = 50,
  before?: string
): Promise<{ messages: DMMessage[]; hasMore: boolean }> => {
  let sql = `
    SELECT dm.id, dm.group_id as "groupId", dm.user_id as "userId",
           dm.parent_message_id as "parentMessageId", dm.text,
           dm.created_at as "createdAt", dm.updated_at as "updatedAt",
           u.id as "user.id", u.email as "user.email",
           u.display_name as "user.displayName", u.avatar_url as "user.avatarUrl"
    FROM dm_messages dm
    JOIN users u ON dm.user_id = u.id
    WHERE dm.group_id = $1 AND dm.deleted_at IS NULL
  `;

  const params: any[] = [groupId];

  if (before) {
    sql += ` AND dm.created_at < (SELECT created_at FROM dm_messages WHERE id = $2)`;
    params.push(before);
  }

  sql += ` ORDER BY dm.created_at DESC LIMIT $${params.length + 1}`;
  params.push(limit + 1);

  const result = await query(sql, params);

  const hasMore = result.rows.length > limit;
  const messages = result.rows.slice(0, limit).map(row => ({
    id: row.id,
    groupId: row.groupId,
    userId: row.userId,
    parentMessageId: row.parentMessageId,
    text: row.text,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    user: {
      id: row['user.id'],
      email: row['user.email'],
      displayName: row['user.displayName'],
      avatarUrl: row['user.avatarUrl'],
      timezone: 'UTC',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  }));

  return { messages: messages.reverse(), hasMore };
};
