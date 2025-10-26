import { query } from '../utils/db.js';
import { v4 as uuidv4 } from 'uuid';

export const createWebhook = async (
  workspaceId: string,
  userId: string,
  appName: string
) => {
  const token = uuidv4();
  const webhookUrl = `${process.env.API_URL || 'http://localhost:3000'}/api/webhooks/${token}`;

  const result = await query(
    `INSERT INTO integrations (workspace_id, app_name, webhook_url, token, created_by)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, workspace_id as "workspaceId", app_name as "appName",
               webhook_url as "webhookUrl", created_at as "createdAt"`,
    [workspaceId, appName, webhookUrl, token, userId]
  );

  return result.rows[0];
};

export const handleIncomingWebhook = async (token: string, payload: any) => {
  const result = await query(
    `SELECT workspace_id, config FROM integrations WHERE token = $1`,
    [token]
  );

  if (result.rows.length === 0) {
    throw new Error('Invalid webhook token');
  }

  // Process webhook payload (simplified - would need channel routing in real app)
  return {
    success: true,
    message: 'Webhook received',
  };
};

export const createSlashCommand = async (
  workspaceId: string,
  userId: string,
  command: string,
  url: string,
  description?: string
) => {
  const result = await query(
    `INSERT INTO slash_commands (workspace_id, command, url, description, created_by)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, workspace_id as "workspaceId", command, url, description, created_at as "createdAt"`,
    [workspaceId, command, url, description, userId]
  );

  return result.rows[0];
};

export const executeSlashCommand = async (
  workspaceId: string,
  command: string,
  userId: string,
  channelId: string,
  text: string
) => {
  const result = await query(
    `SELECT url FROM slash_commands WHERE workspace_id = $1 AND command = $2`,
    [workspaceId, command]
  );

  if (result.rows.length === 0) {
    throw new Error('Unknown command');
  }

  // In a real implementation, make HTTP request to the command URL
  return {
    success: true,
    response: `Command /${command} executed`,
  };
};
