import { Router } from 'express';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { requireAuth } from '../auth/auth.middleware.js';
import { BadRequestError } from '../../shared/errors.js';
import { MockGarminClient } from './garmin.client.mock.js';
import type { GarminClient } from './garmin.client.js';
import { saveGarminConnection } from './garmin.tokens.repo.js';

export const garminRouter = Router();

// Swapped for `new RealGarminClient()` once GARMIN_CONSUMER_KEY/SECRET are set
// and the Garmin Developer Program application has been approved.
const garminClient: GarminClient = new MockGarminClient();

// In-memory pending-request-token store (OAuth1.0a needs the request token's
// secret again during the callback). Fine for a single backend instance /
// dev use; move to the DB or a shared cache before scaling horizontally.
const pendingRequestTokens = new Map<string, { userId: string; requestTokenSecret: string }>();

garminRouter.post('/garmin/connect', requireAuth, async (req, res, next) => {
  try {
    const { authorizeUrl, requestToken, requestTokenSecret } = await garminClient.getRequestToken(
      env.GARMIN_CALLBACK_URL
    );
    pendingRequestTokens.set(requestToken, { userId: req.userId!, requestTokenSecret });
    res.json({ authorizeUrl });
  } catch (err) {
    next(err);
  }
});

const callbackSchema = z.object({
  oauth_token: z.string().min(1),
  oauth_verifier: z.string().min(1),
});

garminRouter.get('/garmin/callback', async (req, res, next) => {
  try {
    const { oauth_token: requestToken, oauth_verifier: verifier } = callbackSchema.parse(req.query);
    const pending = pendingRequestTokens.get(requestToken);
    if (!pending) throw new BadRequestError('Unknown or expired Garmin request token');

    const { garminUserId, accessToken, accessTokenSecret } = await garminClient.getAccessToken(
      requestToken,
      pending.requestTokenSecret,
      verifier
    );
    saveGarminConnection(pending.userId, garminUserId, accessToken, accessTokenSecret);
    pendingRequestTokens.delete(requestToken);

    // The mobile app listens for this deep link to know the connection succeeded.
    res.redirect('groovyapp://garmin-connected');
  } catch (err) {
    next(err);
  }
});
