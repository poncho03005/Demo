import crypto from 'node:crypto';
import OAuth from 'oauth-1.0a';
import { env } from '../../config/env.js';
import type {
  GarminAccessTokenResult,
  GarminActivitySummary,
  GarminClient,
  GarminRequestTokenResult,
} from './garmin.client.js';

const GARMIN_REQUEST_TOKEN_URL = 'https://connectapi.garmin.com/oauth-service/oauth/request_token';
const GARMIN_ACCESS_TOKEN_URL = 'https://connectapi.garmin.com/oauth-service/oauth/access_token';
const GARMIN_AUTHORIZE_URL = 'https://connect.garmin.com/oauthConfirm';

/**
 * Real Garmin Health API client using OAuth 1.0a, per Garmin's Developer
 * Program docs (https://developer.garmin.com/gc-developer-program/health-api/).
 * Requires GARMIN_CONSUMER_KEY / GARMIN_CONSUMER_SECRET to be set once the
 * Garmin Developer Program application has been approved — see README.
 * NOT exercised by tests in this repo since it needs real Garmin credentials
 * and a publicly reachable callback URL; the parsing/validation logic it
 * feeds into (activity.processor.ts) is fully covered by tests instead.
 */
export class RealGarminClient implements GarminClient {
  private oauth: OAuth;

  constructor() {
    if (!env.GARMIN_CONSUMER_KEY || !env.GARMIN_CONSUMER_SECRET) {
      throw new Error(
        'GARMIN_CONSUMER_KEY/GARMIN_CONSUMER_SECRET are required to use RealGarminClient'
      );
    }
    this.oauth = new OAuth({
      consumer: { key: env.GARMIN_CONSUMER_KEY, secret: env.GARMIN_CONSUMER_SECRET },
      signature_method: 'HMAC-SHA1',
      hash_function(baseString, key) {
        return crypto.createHmac('sha1', key).update(baseString).digest('base64');
      },
    });
  }

  async getRequestToken(callbackUrl: string): Promise<GarminRequestTokenResult> {
    const requestData = { url: GARMIN_REQUEST_TOKEN_URL, method: 'POST' };
    const headers = this.oauth.toHeader(this.oauth.authorize(requestData));
    const res = await fetch(`${GARMIN_REQUEST_TOKEN_URL}?oauth_callback=${encodeURIComponent(callbackUrl)}`, {
      method: 'POST',
      headers: { ...headers },
    });
    if (!res.ok) throw new Error(`Garmin request token failed: ${res.status}`);
    const params = new URLSearchParams(await res.text());
    const requestToken = params.get('oauth_token') ?? '';
    const requestTokenSecret = params.get('oauth_token_secret') ?? '';
    return {
      requestToken,
      requestTokenSecret,
      authorizeUrl: `${GARMIN_AUTHORIZE_URL}?oauth_token=${requestToken}`,
    };
  }

  async getAccessToken(
    requestToken: string,
    requestTokenSecret: string,
    verifier: string
  ): Promise<GarminAccessTokenResult> {
    const requestData = { url: GARMIN_ACCESS_TOKEN_URL, method: 'POST' };
    const token = { key: requestToken, secret: requestTokenSecret };
    const headers = this.oauth.toHeader(this.oauth.authorize(requestData, token));
    const res = await fetch(`${GARMIN_ACCESS_TOKEN_URL}?oauth_verifier=${encodeURIComponent(verifier)}`, {
      method: 'POST',
      headers: { ...headers },
    });
    if (!res.ok) throw new Error(`Garmin access token exchange failed: ${res.status}`);
    const params = new URLSearchParams(await res.text());
    return {
      garminUserId: params.get('userId') ?? '',
      accessToken: params.get('oauth_token') ?? '',
      accessTokenSecret: params.get('oauth_token_secret') ?? '',
    };
  }

  async fetchActivity(
    callbackUrl: string,
    accessToken: string,
    accessTokenSecret: string
  ): Promise<GarminActivitySummary> {
    const requestData = { url: callbackUrl, method: 'GET' };
    const token = { key: accessToken, secret: accessTokenSecret };
    const headers = this.oauth.toHeader(this.oauth.authorize(requestData, token));
    const res = await fetch(callbackUrl, { headers: { ...headers } });
    if (!res.ok) throw new Error(`Garmin activity fetch failed: ${res.status}`);
    const body = (await res.json()) as Record<string, unknown>;
    return {
      garminActivityId: String(body.summaryId ?? body.activityId),
      sportType: String(body.activityType ?? 'other'),
      distanceMeters: Number(body.distanceInMeters ?? 0),
      durationSeconds: Number(body.durationInSeconds ?? 0),
      avgHeartRate: body.averageHeartRateInBeatsPerMinute
        ? Number(body.averageHeartRateInBeatsPerMinute)
        : null,
      startTime: String(body.startTimeInSeconds ? new Date(Number(body.startTimeInSeconds) * 1000).toISOString() : new Date().toISOString()),
    };
  }
}
