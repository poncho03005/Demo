import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { equipOwnedItem, getAvatar } from './avatar.service.js';

export const avatarRouter = Router();

avatarRouter.get('/me/avatar', requireAuth, (req, res) => {
  res.json({ avatar: getAvatar(req.userId!) });
});

const equipSchema = z.object({
  slot: z.enum(['hat', 'outfit', 'background', 'accessory']),
  shopItemId: z.string().min(1).nullable(),
});

avatarRouter.post('/me/avatar/equip', requireAuth, (req, res, next) => {
  try {
    const { slot, shopItemId } = equipSchema.parse(req.body);
    const avatar = equipOwnedItem(req.userId!, shopItemId, slot);
    res.json({ avatar });
  } catch (err) {
    next(err);
  }
});
