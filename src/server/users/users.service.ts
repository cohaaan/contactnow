import { query } from '../utils/db.js';
import { uploadFile } from '../utils/s3.js';
import { AppError } from '../middleware/errorHandler.js';
import { v4 as uuidv4 } from 'uuid';

export const updateUser = async (
  userId: string,
  updates: {
    displayName?: string;
    statusText?: string;
    statusEmoji?: string;
    statusExpiry?: Date;
    timezone?: string;
  }
) => {
  const fields: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (updates.displayName !== undefined) {
    fields.push(`display_name = $${paramCount++}`);
    values.push(updates.displayName);
  }

  if (updates.statusText !== undefined) {
    fields.push(`status_text = $${paramCount++}`);
    values.push(updates.statusText);
  }

  if (updates.statusEmoji !== undefined) {
    fields.push(`status_emoji = $${paramCount++}`);
    values.push(updates.statusEmoji);
  }

  if (updates.statusExpiry !== undefined) {
    fields.push(`status_expiry = $${paramCount++}`);
    values.push(updates.statusExpiry);
  }

  if (updates.timezone !== undefined) {
    fields.push(`timezone = $${paramCount++}`);
    values.push(updates.timezone);
  }

  if (fields.length === 0) return;

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(userId);

  await query(
    `UPDATE users SET ${fields.join(', ')} WHERE id = $${paramCount}`,
    values
  );
};

export const uploadAvatar = async (
  userId: string,
  file: Express.Multer.File
): Promise<string> => {
  const ext = file.originalname.split('.').pop();
  const s3Key = `avatars/${userId}-${uuidv4()}.${ext}`;

  await uploadFile(s3Key, file.buffer, file.mimetype);

  const avatarUrl = `${process.env.S3_ENDPOINT}/${process.env.S3_BUCKET}/${s3Key}`;

  await query(
    `UPDATE users SET avatar_url = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2`,
    [avatarUrl, userId]
  );

  return avatarUrl;
};

export const getWorkspaceUsers = async (workspaceId: string) => {
  const result = await query(
    `SELECT u.id, u.email, u.display_name as "displayName", u.avatar_url as "avatarUrl",
            u.status_text as "statusText", u.status_emoji as "statusEmoji",
            wm.role, p.status as "presenceStatus"
     FROM users u
     JOIN workspace_members wm ON u.id = wm.user_id
     LEFT JOIN presence p ON u.id = p.user_id AND p.workspace_id = wm.workspace_id
     WHERE wm.workspace_id = $1 AND wm.deleted_at IS NULL
     ORDER BY u.display_name ASC`,
    [workspaceId]
  );

  return result.rows;
};

export const getUserPreferences = async (userId: string, workspaceId: string) => {
  const result = await query(
    `SELECT theme, notification_settings as "notificationSettings",
            sidebar_preferences as "sidebarPreferences"
     FROM user_preferences
     WHERE user_id = $1 AND workspace_id = $2`,
    [userId, workspaceId]
  );

  if (result.rows.length === 0) {
    // Create default preferences
    await query(
      `INSERT INTO user_preferences (user_id, workspace_id, theme, notification_settings, sidebar_preferences)
       VALUES ($1, $2, 'light', '{}', '{}')`,
      [userId, workspaceId]
    );

    return {
      theme: 'light',
      notificationSettings: {},
      sidebarPreferences: {},
    };
  }

  return result.rows[0];
};

export const updateUserPreferences = async (
  userId: string,
  workspaceId: string,
  updates: {
    theme?: string;
    notificationSettings?: any;
    sidebarPreferences?: any;
  }
) => {
  const fields: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (updates.theme) {
    fields.push(`theme = $${paramCount++}`);
    values.push(updates.theme);
  }

  if (updates.notificationSettings) {
    fields.push(`notification_settings = $${paramCount++}`);
    values.push(JSON.stringify(updates.notificationSettings));
  }

  if (updates.sidebarPreferences) {
    fields.push(`sidebar_preferences = $${paramCount++}`);
    values.push(JSON.stringify(updates.sidebarPreferences));
  }

  if (fields.length === 0) return;

  values.push(userId, workspaceId);

  await query(
    `UPDATE user_preferences SET ${fields.join(', ')}
     WHERE user_id = $${paramCount++} AND workspace_id = $${paramCount}`,
    values
  );
};
