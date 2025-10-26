import { query } from '../utils/db.js';

export const createWorkflow = async (
  workspaceId: string,
  userId: string,
  name: string,
  triggerType: string,
  triggerConfig: any,
  steps: any[]
) => {
  const result = await query(
    `INSERT INTO workflows (workspace_id, name, trigger_type, trigger_config, steps, created_by)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, workspace_id as "workspaceId", name, trigger_type as "triggerType",
               trigger_config as "triggerConfig", steps, active, created_at as "createdAt"`,
    [workspaceId, name, triggerType, JSON.stringify(triggerConfig), JSON.stringify(steps), userId]
  );

  return result.rows[0];
};

export const getWorkspaceWorkflows = async (workspaceId: string) => {
  const result = await query(
    `SELECT id, workspace_id as "workspaceId", name, trigger_type as "triggerType",
            trigger_config as "triggerConfig", steps, active, created_at as "createdAt"
     FROM workflows
     WHERE workspace_id = $1
     ORDER BY created_at DESC`,
    [workspaceId]
  );

  return result.rows;
};

export const triggerWorkflow = async (workflowId: string, context: any) => {
  // Simplified workflow execution
  // In production, this would be a full workflow engine
  return {
    success: true,
    message: 'Workflow triggered',
  };
};
