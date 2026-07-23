import { nanoid } from 'nanoid';
import type {
  GarminAccessTokenResult,
  GarminActivitySummary,
  GarminClient,
  GarminRequestTokenResult,
} from './garmin.client.js';

/**
 * Stand-in for the real Garmin OAuth1.0a + Health API client, used until the
 * app has been approved for Garmin Developer Program access (see README /
 * plan notes). Lets the whole Garmin-connect flow and webhook pipeline be
 * built and tested end-to-end without real credentials.
 */
export class MockGarminClient implements GarminClient {
  async getRequestToken(callbackUrl: string): Promise<GarminRequestTokenResult> {
    const requestToken = `mock-request-token-${nanoid(8)}`;
    return {
      requestToken,
      requestTokenSecret: `mock-secret-${nanoid(8)}`,
      authorizeUrl: `${callbackUrl}?oauth_token=${requestToken}&oauth_verifier=mock-verifier&mock=1`,
    };
  }

  async getAccessToken(): Promise<GarminAccessTokenResult> {
    return {
      garminUserId: `mock-garmin-user-${nanoid(6)}`,
      accessToken: `mock-access-token-${nanoid(8)}`,
      accessTokenSecret: `mock-access-secret-${nanoid(8)}`,
    };
  }

  async fetchActivity(callbackUrl: string): Promise<GarminActivitySummary> {
    return {
      garminActivityId: `mock-activity-${nanoid(8)}`,
      sportType: 'running',
      distanceMeters: 5000,
      durationSeconds: 1800,
      avgHeartRate: 150,
      startTime: new Date().toISOString(),
    };
  }
}
