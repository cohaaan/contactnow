import { query } from '../utils/db.js';
import redis from '../utils/redis.js';

const PRESENCE_TTL = 300; // 5 minutes
const ACTIVE_THRESHOLD = 300000; // 5 minutes in milliseconds

export const updatePresence = async (
  userId: string,
  workspaceId: string,
  status: 'active' | 'away' | 'dnd',
  activeChannelId?: string
) => {
  // Update in database
  await query(
    `INSERT INTO presence (user_id, workspace_id, status, last_seen_at, active_channel_id)
     VALUES ($1, $2, $3, CURRENT_TIMESTAMP, $4)
     ON CONFLICT (user_id, workspace_id) DO UPDATE SET
       status = $3,
       last_seen_at = CURRENT_TIMESTAMP,
       active_channel_id = $4`,
    [userId, workspaceId, status, activeChannelId || null]
  );

  // Update in Redis for faster access
  const key = `presence:${workspaceId}:${userId}`;
  await redis.setex(
    key,
    PRESENCE_TTL,
    JSON.stringify({
      userId,
      workspaceId,
      status,
      lastSeenAt: new Date().toISOString(),
      activeChannelId,
    })
  );
};

export const getUserPresence = async (userId: string, workspaceId: string) => {
  // Try Redis first
  const key = `presence:${workspaceId}:${userId}`;
  const cached = await redis.get(key);

  if (cached) {
    return JSON.parse(cached);
  }

  // Fall back to database
  const result = await query(
    `SELECT user_id as "userId", workspace_id as "workspaceId", status,
            last_seen_at as "lastSeenAt", active_channel_id as "activeChannelId"
     FROM presence
     WHERE user_id = $1 AND workspace_id = $2`,
    [userId, workspaceId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const presence = result.rows[0];

  // Determine if user is actually active based on last seen time
  const lastSeen = new Date(presence.lastSeenAt);
  const timeSinceLastSeen = Date.now() - lastSeen.getTime();

  if (timeSinceLastSeen > ACTIVE_THRESHOLD && presence.status !== 'dnd') {
    presence.status = 'away';
  }

  return presence;
};

export const getWorkspacePresences = async (workspaceId: string) => {
  const result = await query(
    `SELECT user_id as "userId", workspace_id as "workspaceId", status,
            last_seen_at as "lastSeenAt", active_channel_id as "activeChannelId"
     FROM presence
     WHERE workspace_id = $1`,
    [workspaceId]
  );

  return result.rows.map(row => {
    const lastSeen = new Date(row.lastSeenAt);
    const timeSinceLastSeen = Date.now() - lastSeen.getTime();

    if (timeSinceLastSeen > ACTIVE_THRESHOLD && row.status !== 'dnd') {
      row.status = 'away';
    }

    return row;
  });
};

export const setUserAway = async (userId: string, workspaceId: string) => {
  await updatePresence(userId, workspaceId, 'away');
};

export const setUserDND = async (
  userId: string,
  workspaceId: string,
  until?: Date
) => {
  await updatePresence(userId, workspaceId, 'dnd');

  if (until) {
    // Schedule DND end (would need a job scheduler in production)
    const ttl = Math.floor((until.getTime() - Date.now()) / 1000);
    await redis.setex(`dnd:${workspaceId}:${userId}`, ttl, 'true');
  }
};
