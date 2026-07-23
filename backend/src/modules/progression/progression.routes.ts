import { Router } from 'express';
import { requireAuth } from '../auth/auth.middleware.js';
import { computeLevelProgress } from './level.service.js';
import { getProgression } from './progression.repo.js';

export const progressionRouter = Router();

progressionRouter.get('/me/progression', requireAuth, (req, res) => {
  const progression = getProgression(req.userId!);
  const coinBalance = progression?.coinBalance ?? 0;
  const levelProgress = computeLevelProgress(progression?.totalXp ?? 0);
  res.json({ ...levelProgress, coinBalance });
});
