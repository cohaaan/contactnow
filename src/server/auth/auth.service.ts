import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { query } from '../utils/db.js';
import { AppError } from '../middleware/errorHandler.js';
import { User } from '../../shared/types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
const SALT_ROUNDS = 10;

export interface AuthTokens {
  accessToken: string;
  user: User;
}

export const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, SALT_ROUNDS);
};

export const comparePassword = async (
  password: string,
  hash: string
): Promise<boolean> => {
  return await bcrypt.compare(password, hash);
};

export const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

export const verifyToken = (token: string): { userId: string } => {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string };
  } catch (error) {
    throw new AppError('Invalid or expired token', 401);
  }
};

export const signup = async (
  email: string,
  password: string,
  displayName: string
): Promise<AuthTokens> => {
  // Validate password
  if (password.length < 8) {
    throw new AppError('Password must be at least 8 characters long', 400);
  }

  // Check if user exists
  const existingUser = await query('SELECT id FROM users WHERE email = $1', [email]);
  if (existingUser.rows.length > 0) {
    throw new AppError('Email already registered', 400);
  }

  // Hash password
  const passwordHash = await hashPassword(password);

  // Create user
  const result = await query(
    `INSERT INTO users (email, password_hash, display_name, timezone)
     VALUES ($1, $2, $3, $4)
     RETURNING id, email, display_name as "displayName", avatar_url as "avatarUrl",
               timezone, created_at as "createdAt", updated_at as "updatedAt"`,
    [email, passwordHash, displayName, 'UTC']
  );

  const user = result.rows[0];
  const accessToken = generateToken(user.id);

  return { accessToken, user };
};

export const login = async (email: string, password: string): Promise<AuthTokens> => {
  // Find user
  const result = await query(
    `SELECT id, email, password_hash, display_name as "displayName",
            avatar_url as "avatarUrl", timezone,
            created_at as "createdAt", updated_at as "updatedAt"
     FROM users WHERE email = $1`,
    [email]
  );

  if (result.rows.length === 0) {
    throw new AppError('Invalid email or password', 401);
  }

  const user = result.rows[0];
  const passwordHash = user.password_hash;
  delete user.password_hash;

  // Verify password
  const isValid = await comparePassword(password, passwordHash);
  if (!isValid) {
    throw new AppError('Invalid email or password', 401);
  }

  const accessToken = generateToken(user.id);

  return { accessToken, user };
};

export const getUserById = async (userId: string): Promise<User | null> => {
  const result = await query(
    `SELECT id, email, display_name as "displayName", avatar_url as "avatarUrl",
            status_text as "statusText", status_emoji as "statusEmoji",
            status_expiry as "statusExpiry", timezone,
            created_at as "createdAt", updated_at as "updatedAt"
     FROM users WHERE id = $1`,
    [userId]
  );

  return result.rows[0] || null;
};
