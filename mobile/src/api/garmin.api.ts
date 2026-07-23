import { apiRequest } from './client';

export function startGarminConnect() {
  return apiRequest<{ authorizeUrl: string }>('/garmin/connect', { method: 'POST' });
}

/**
 * Connects Garmin using the user's normal Garmin Connect email/password —
 * no Garmin Developer Program approval needed. See
 * backend/src/modules/garmin/garmin.unofficial.client.ts for how the
 * password is used only transiently and never stored.
 */
export function connectGarminUnofficial(email: string, password: string) {
  return apiRequest<{ connected: true }>('/garmin/connect/unofficial', {
    method: 'POST',
    body: { email, password },
  });
}

export interface GarminSyncResult {
  checked: number;
  newActivities: number;
  xpGained: number;
  coinsGained: number;
}

/** Pulls recent activities from Garmin Connect and awards XP/coins for any
 * new ones. Call this on pull-to-refresh or after connecting. */
export function syncGarminActivities() {
  return apiRequest<GarminSyncResult>('/garmin/sync', { method: 'POST' });
}

export interface SimulateActivityInput {
  sportType: 'running' | 'swimming' | 'cycling';
  distanceMeters: number;
  durationSeconds: number;
  avgHeartRate?: number;
}

export interface SimulateActivityResult {
  status: 'processed' | 'duplicate';
  activityId?: string;
  xp?: number;
  coins?: number;
}

/** Dev-only helper: simulates a Garmin activity so the reward loop can be
 * exercised before real Garmin credentials/webhooks exist. */
export function simulateGarminActivity(input: SimulateActivityInput) {
  return apiRequest<SimulateActivityResult>('/dev/garmin/simulate-webhook', {
    method: 'POST',
    body: input,
  });
}
