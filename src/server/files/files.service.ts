import { query } from '../utils/db.js';
import { uploadFile, getFileUrl, deleteFile as deleteS3File } from '../utils/s3.js';
import { AppError } from '../middleware/errorHandler.js';
import { v4 as uuidv4 } from 'uuid';

export const uploadFileToWorkspace = async (
  workspaceId: string,
  userId: string,
  file: Express.Multer.File
): Promise<any> => {
  // Validate file size (100MB limit)
  const maxSize = parseInt(process.env.MAX_FILE_SIZE || '104857600');
  if (file.size > maxSize) {
    throw new AppError('File size exceeds maximum allowed size', 400);
  }

  // Generate S3 key
  const ext = file.originalname.split('.').pop();
  const s3Key = `${workspaceId}/${uuidv4()}.${ext}`;

  // Upload to S3
  await uploadFile(s3Key, file.buffer, file.mimetype);

  // Save metadata to database
  const result = await query(
    `INSERT INTO files (workspace_id, uploaded_by, filename, mime_type, size_bytes, s3_key)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, workspace_id as "workspaceId", uploaded_by as "uploadedBy",
               filename, mime_type as "mimeType", size_bytes as "sizeBytes",
               s3_key as "s3Key", created_at as "createdAt"`,
    [workspaceId, userId, file.originalname, file.mimetype, file.size, s3Key]
  );

  return result.rows[0];
};

export const getFileDownloadUrl = async (fileId: string): Promise<string> => {
  const result = await query(
    `SELECT s3_key FROM files WHERE id = $1`,
    [fileId]
  );

  if (result.rows.length === 0) {
    throw new AppError('File not found', 404);
  }

  const s3Key = result.rows[0].s3_key;
  return await getFileUrl(s3Key, 3600); // 1 hour expiry
};

export const deleteFileFromWorkspace = async (
  fileId: string,
  userId: string
): Promise<void> => {
  const result = await query(
    `SELECT s3_key, uploaded_by FROM files WHERE id = $1`,
    [fileId]
  );

  if (result.rows.length === 0) {
    throw new AppError('File not found', 404);
  }

  // Only uploader can delete (admins would require additional check)
  if (result.rows[0].uploaded_by !== userId) {
    throw new AppError('You can only delete your own files', 403);
  }

  const s3Key = result.rows[0].s3_key;

  // Delete from S3
  await deleteS3File(s3Key);

  // Delete from database
  await query(`DELETE FROM files WHERE id = $1`, [fileId]);
};

export const attachFileToMessage = async (
  messageId: string,
  fileId: string
): Promise<void> => {
  await query(
    `INSERT INTO message_files (message_id, file_id)
     VALUES ($1, $2)
     ON CONFLICT DO NOTHING`,
    [messageId, fileId]
  );
};
