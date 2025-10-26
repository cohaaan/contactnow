import { query } from '../utils/db.js';

export const createCanvas = async (
  workspaceId: string,
  userId: string,
  title: string
) => {
  const result = await query(
    `INSERT INTO canvas_documents (workspace_id, title, content_blocks, created_by)
     VALUES ($1, $2, $3, $4)
     RETURNING id, workspace_id as "workspaceId", title, content_blocks as "contentBlocks",
               created_at as "createdAt", updated_at as "updatedAt"`,
    [workspaceId, title, JSON.stringify([]), userId]
  );

  return result.rows[0];
};

export const updateCanvas = async (
  canvasId: string,
  userId: string,
  contentBlocks: any[]
) => {
  await query(
    `UPDATE canvas_documents
     SET content_blocks = $1, updated_at = CURRENT_TIMESTAMP
     WHERE id = $2`,
    [JSON.stringify(contentBlocks), canvasId]
  );
};

export const getCanvas = async (canvasId: string) => {
  const result = await query(
    `SELECT id, workspace_id as "workspaceId", title, content_blocks as "contentBlocks",
            created_by as "createdBy", created_at as "createdAt", updated_at as "updatedAt"
     FROM canvas_documents
     WHERE id = $1`,
    [canvasId]
  );

  return result.rows[0] || null;
};
