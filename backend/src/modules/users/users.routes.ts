import { Router } from 'express';
import { requireAuth } from '../auth/auth.middleware.js';
import { findConnectionByUserId } from '../garmin/garmin.tokens.repo.js';
import { findUserById } from './users.repo.js';

export const usersRouter = Router();

usersRouter.get('/me', requireAuth, (req, res) => {
  const user = findUserById(req.userId!);
  const garminConnection = findConnectionByUserId(req.userId!);
  res.json({
    user: user && { id: user.id, email: user.email, displayName: user.displayName },
    garminConnected: Boolean(garminConnection),
  });
});
