import { Request, Response } from 'express';
import { signup, login, getUserById } from './auth.service.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const signupController = asyncHandler(async (req: Request, res: Response) => {
  const { email, password, displayName } = req.body;

  if (!email || !password || !displayName) {
    return res.status(400).json({
      success: false,
      error: 'Email, password, and display name are required',
    });
  }

  const { accessToken, user } = await signup(email, password, displayName);

  res.cookie('token', accessToken, COOKIE_OPTIONS);

  res.status(201).json({
    success: true,
    data: { user },
  });
});

export const loginController = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Email and password are required',
    });
  }

  const { accessToken, user } = await login(email, password);

  res.cookie('token', accessToken, COOKIE_OPTIONS);

  res.json({
    success: true,
    data: { user },
  });
});

export const logoutController = asyncHandler(async (req: Request, res: Response) => {
  res.clearCookie('token');

  res.json({
    success: true,
    message: 'Logged out successfully',
  });
});

export const getMeController = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: 'Not authenticated',
    });
  }

  res.json({
    success: true,
    data: { user: req.user },
  });
});
