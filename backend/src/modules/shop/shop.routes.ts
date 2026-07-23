import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { listActiveShopItems, listInventoryForUser } from './shop.repo.js';
import { purchaseShopItem } from './shop.service.js';

export const shopRouter = Router();

shopRouter.get('/shop/items', requireAuth, (_req, res) => {
  res.json({ items: listActiveShopItems() });
});

shopRouter.get('/me/inventory', requireAuth, (req, res) => {
  res.json({ inventory: listInventoryForUser(req.userId!) });
});

const purchaseSchema = z.object({ shopItemId: z.string().min(1) });

shopRouter.post('/shop/purchase', requireAuth, (req, res, next) => {
  try {
    const { shopItemId } = purchaseSchema.parse(req.body);
    const result = purchaseShopItem(req.userId!, shopItemId);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});
