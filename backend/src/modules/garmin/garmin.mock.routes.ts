import { Router } from 'express';
import { z } from 'zod';
import { requireAuth } from '../auth/auth.middleware.js';
import { processActivity } from '../activities/activity.processor.js';

export const garminMockRouter = Router();

const simulateSchema = z.object({
  sportType: z.enum(['running', 'swimming', 'cycling', 'other']),
  distanceMeters: z.number().positive(),
  durationSeconds: z.number().positive(),
  avgHeartRate: z.number().positive().optional(),
  garminActivityId: z.string().optional(),
  startTime: z.string().optional(),
});

/**
 * Dev-only endpoint that simulates a Garmin activity notification for the
 * currently authenticated user, running it through the exact same
 * processActivity() pipeline the real webhook uses. This is how the whole
 * reward loop (activity -> XP/coins/level -> visible in app) is verified
 * before real Garmin Health API credentials exist.
 */
garminMockRouter.post('/dev/garmin/simulate-webhook', requireAuth, (req, res, next) => {
  try {
    const input = simulateSchema.parse(req.body);
    const result = processActivity(req.userId!, {
      garminActivityId: input.garminActivityId ?? `sim-${Date.now()}`,
      sportType: input.sportType,
      distanceMeters: input.distanceMeters,
      durationSeconds: input.durationSeconds,
      avgHeartRate: input.avgHeartRate ?? null,
      startTime: input.startTime ?? new Date().toISOString(),
    });
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});
