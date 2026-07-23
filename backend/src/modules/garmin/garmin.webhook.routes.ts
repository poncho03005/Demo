import { Router } from 'express';
import { z } from 'zod';
import { processActivity } from '../activities/activity.processor.js';
import { findConnectionByGarminUserId } from './garmin.tokens.repo.js';
import { MockGarminClient } from './garmin.client.mock.js';
import type { GarminClient } from './garmin.client.js';
import { logger } from '../../shared/logger.js';

export const garminWebhookRouter = Router();

// Same client used for the OAuth flow; swap both together for RealGarminClient.
const garminClient: GarminClient = new MockGarminClient();

const pingSchema = z.object({
  activities: z.array(
    z.object({
      userId: z.string(),
      callbackURL: z.string(),
    })
  ),
});

const pushActivitySchema = z.object({
  userId: z.string(),
  summaryId: z.string(),
  activityType: z.string(),
  distanceInMeters: z.number(),
  durationInSeconds: z.number(),
  averageHeartRateInBeatsPerMinute: z.number().nullable().optional(),
  startTimeInSeconds: z.number(),
});

const pushSchema = z.object({
  activities: z.array(pushActivitySchema),
});

/**
 * Garmin's "Ping" delivery model: a lightweight notification containing a
 * callbackURL we must pull the real summary from using the stored OAuth
 * tokens for that Garmin user.
 */
garminWebhookRouter.post('/webhooks/garmin/ping', async (req, res, next) => {
  try {
    const { activities } = pingSchema.parse(req.body);
    for (const { userId: garminUserId, callbackURL } of activities) {
      const connection = findConnectionByGarminUserId(garminUserId);
      if (!connection) {
        logger.warn(`Ping for unknown Garmin user ${garminUserId}, skipping`);
        continue;
      }
      const summary = await garminClient.fetchActivity(
        callbackURL,
        connection.accessToken,
        connection.accessTokenSecret
      );
      processActivity(connection.userId, {
        garminActivityId: summary.garminActivityId,
        sportType: summary.sportType,
        distanceMeters: summary.distanceMeters,
        durationSeconds: summary.durationSeconds,
        avgHeartRate: summary.avgHeartRate,
        startTime: summary.startTime,
      });
    }
    res.status(200).json({ received: activities.length });
  } catch (err) {
    next(err);
  }
});

/**
 * Garmin's "Push" delivery model: the full activity summary is included
 * directly in the webhook body.
 */
garminWebhookRouter.post('/webhooks/garmin/activities', async (req, res, next) => {
  try {
    const { activities } = pushSchema.parse(req.body);
    const results = activities.map((activity) => {
      const connection = findConnectionByGarminUserId(activity.userId);
      if (!connection) {
        logger.warn(`Push for unknown Garmin user ${activity.userId}, skipping`);
        return null;
      }
      return processActivity(connection.userId, {
        garminActivityId: activity.summaryId,
        sportType: activity.activityType,
        distanceMeters: activity.distanceInMeters,
        durationSeconds: activity.durationInSeconds,
        avgHeartRate: activity.averageHeartRateInBeatsPerMinute,
        startTime: new Date(activity.startTimeInSeconds * 1000).toISOString(),
      });
    });
    res.status(200).json({ processed: results.filter(Boolean).length });
  } catch (err) {
    next(err);
  }
});
