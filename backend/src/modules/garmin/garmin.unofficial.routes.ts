import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { NotFoundError } from '../../shared/errors.js';
import { processActivity } from '../activities/activity.processor.js';
import {
  fetchRecentActivities,
  loginWithGarminCredentials,
  type StoredGarminTokens,
} from './garmin.unofficial.client.js';
import {
  findConnectionByUserId,
  updateGarminConnectionTokens,
  upsertUnofficialGarminConnection,
} from './garmin.tokens.repo.js';

export const garminUnofficialRouter = Router();

const connectSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

/**
 * Connects Garmin using the user's normal Garmin Connect email/password —
 * no Garmin Developer Program approval needed (contrast with
 * garmin.routes.ts, which drives the official OAuth1.0a Health API flow).
 * The password is only used here, in-memory, to establish a session; it is
 * never stored. See garmin.unofficial.client.ts for the tradeoffs.
 */
garminUnofficialRouter.post('/garmin/connect/unofficial', requireAuth, async (req, res, next) => {
  try {
    const { email, password } = connectSchema.parse(req.body);
    const { tokens, garminUserId } = await loginWithGarminCredentials(email, password);
    upsertUnofficialGarminConnection(req.userId!, garminUserId, JSON.stringify(tokens));
    res.status(201).json({ connected: true });
  } catch (err) {
    next(err);
  }
});

/**
 * Pulls recent activities from Garmin Connect for the currently authenticated
 * user and runs each one through the same processActivity() pipeline the
 * webhook/simulate-webhook routes use, so rewards and idempotency behave
 * identically regardless of how the activity arrived. There is no
 * push/webhook delivery in the unofficial flow, so the mobile app calls this
 * on a pull-to-refresh / periodic basis instead.
 */
garminUnofficialRouter.post('/garmin/sync', requireAuth, async (req, res, next) => {
  try {
    const connection = findConnectionByUserId(req.userId!);
    if (!connection) throw new NotFoundError('Garmin no está conectado');

    const tokens = JSON.parse(connection.accessToken) as StoredGarminTokens;
    const { activities, refreshedTokens } = await fetchRecentActivities(tokens);
    updateGarminConnectionTokens(req.userId!, JSON.stringify(refreshedTokens));

    const results = activities.map((activity) => processActivity(req.userId!, activity));
    const newCount = results.filter((r) => r.status === 'processed').length;
    const xpGained = results.reduce((sum, r) => sum + (r.xp ?? 0), 0);
    const coinsGained = results.reduce((sum, r) => sum + (r.coins ?? 0), 0);

    res.json({ checked: activities.length, newActivities: newCount, xpGained, coinsGained });
  } catch (err) {
    next(err);
  }
});
