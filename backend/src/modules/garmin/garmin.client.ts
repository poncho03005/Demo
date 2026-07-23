export interface GarminRequestTokenResult {
  authorizeUrl: string;
  requestToken: string;
  requestTokenSecret: string;
}

export interface GarminAccessTokenResult {
  garminUserId: string;
  accessToken: string;
  accessTokenSecret: string;
}

export interface GarminActivitySummary {
  garminActivityId: string;
  sportType: string;
  distanceMeters: number;
  durationSeconds: number;
  avgHeartRate?: number | null;
  startTime: string;
}

/**
 * Abstraction over Garmin's Health API so the rest of the backend never
 * depends on whether we're talking to the real OAuth1.0a/webhook flow or a
 * local mock. Swap the implementation wired up in garmin.routes.ts once real
 * Garmin Developer Program credentials are approved.
 */
export interface GarminClient {
  getRequestToken(callbackUrl: string): Promise<GarminRequestTokenResult>;
  getAccessToken(
    requestToken: string,
    requestTokenSecret: string,
    verifier: string
  ): Promise<GarminAccessTokenResult>;
  /** Used by the "ping" delivery model: pull the full summary from Garmin's callback URL. */
  fetchActivity(
    callbackUrl: string,
    accessToken: string,
    accessTokenSecret: string
  ): Promise<GarminActivitySummary>;
}
