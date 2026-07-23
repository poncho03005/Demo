import express from 'express';
import type { ErrorRequestHandler } from 'express';
import { env } from './config/env.js';
import { HttpError } from './shared/errors.js';
import { logger } from './shared/logger.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { usersRouter } from './modules/users/users.routes.js';
import { activitiesRouter } from './modules/activities/activities.routes.js';
import { progressionRouter } from './modules/progression/progression.routes.js';
import { shopRouter } from './modules/shop/shop.routes.js';
import { avatarRouter } from './modules/avatar/avatar.routes.js';
import { garminRouter } from './modules/garmin/garmin.routes.js';
import { garminWebhookRouter } from './modules/garmin/garmin.webhook.routes.js';
import { garminMockRouter } from './modules/garmin/garmin.mock.routes.js';

export function createApp() {
  const app = express();
  app.use(express.json());

  app.get('/health', (_req, res) => res.json({ status: 'ok' }));

  app.use('/auth', authRouter);
  app.use(usersRouter);
  app.use(activitiesRouter);
  app.use(progressionRouter);
  app.use(shopRouter);
  app.use(avatarRouter);
  app.use(garminRouter);
  app.use(garminWebhookRouter);

  if (env.NODE_ENV !== 'production') {
    app.use(garminMockRouter);
  }

  const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.message });
    }
    logger.error(err);
    res.status(500).json({ error: 'Internal server error' });
  };
  app.use(errorHandler);

  return app;
}
