import { Router } from 'express';
import { requireAuth } from '../auth/auth.middleware.js';
import { NotFoundError } from '../../shared/errors.js';
import { getActivityById, listActivitiesForUser } from './activities.repo.js';

export const activitiesRouter = Router();

activitiesRouter.get('/activities', requireAuth, (req, res) => {
  const items = listActivitiesForUser(req.userId!);
  res.json({ activities: items });
});

activitiesRouter.get('/activities/:id', requireAuth, (req, res, next) => {
  try {
    const activity = getActivityById(req.userId!, req.params.id as string);
    if (!activity) throw new NotFoundError('Activity not found');
    res.json({ activity });
  } catch (err) {
    next(err);
  }
});
