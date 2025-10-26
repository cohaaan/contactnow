import { query } from '../utils/db.js';
import { AppError } from '../middleware/errorHandler.js';

export const startHuddle = async (channelId: string, userId: string) => {
  // Check if huddle already active in channel
  const existing = await query(
    `SELECT id FROM huddles WHERE channel_id = $1 AND ended_at IS NULL`,
    [channelId]
  );

  if (existing.rows.length > 0) {
    throw new AppError('Huddle already active in this channel', 400);
  }

  const result = await query(
    `INSERT INTO huddles (channel_id, started_by, participants)
     VALUES ($1, $2, $3)
     RETURNING id, channel_id as "channelId", started_by as "startedBy",
               started_at as "startedAt", participants`,
    [channelId, userId, JSON.stringify([{ userId, joinedAt: new Date(), isMuted: false, isVideoOn: false }])]
  );

  return result.rows[0];
};

export const joinHuddle = async (huddleId: string, userId: string) => {
  const result = await query(
    `SELECT participants FROM huddles WHERE id = $1 AND ended_at IS NULL`,
    [huddleId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Huddle not found or already ended', 404);
  }

  const participants = result.rows[0].participants;
  participants.push({ userId, joinedAt: new Date(), isMuted: false, isVideoOn: false });

  await query(
    `UPDATE huddles SET participants = $1 WHERE id = $2`,
    [JSON.stringify(participants), huddleId]
  );

  // Return ICE servers for WebRTC
  return {
    iceServers: [
      { urls: process.env.STUN_SERVER || 'stun:stun.l.google.com:19302' },
    ],
  };
};

export const leaveHuddle = async (huddleId: string, userId: string) => {
  const result = await query(
    `SELECT participants FROM huddles WHERE id = $1`,
    [huddleId]
  );

  if (result.rows.length === 0) {
    throw new AppError('Huddle not found', 404);
  }

  const participants = result.rows[0].participants.filter((p: any) => p.userId !== userId);

  await query(
    `UPDATE huddles SET participants = $1 WHERE id = $2`,
    [JSON.stringify(participants), huddleId]
  );

  // End huddle if no participants left
  if (participants.length === 0) {
    await query(
      `UPDATE huddles SET ended_at = CURRENT_TIMESTAMP WHERE id = $1`,
      [huddleId]
    );
  }
};

export const endHuddle = async (huddleId: string, userId: string) => {
  await query(
    `UPDATE huddles SET ended_at = CURRENT_TIMESTAMP WHERE id = $1`,
    [huddleId]
  );
};
