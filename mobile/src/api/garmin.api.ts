import { apiRequest } from './client';

export function startGarminConnect() {
  return apiRequest<{ authorizeUrl: string }>('/garmin/connect', { method: 'POST' });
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
