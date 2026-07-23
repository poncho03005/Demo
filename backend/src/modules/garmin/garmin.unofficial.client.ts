import GarminConnectModule from 'garmin-connect';
import { BadRequestError } from '../../shared/errors.js';
import type { SportType } from '../activities/xpCoin.calculator.js';

// `garmin-connect` defines its named export via a getter
// (Object.defineProperty), which Node's ESM/CJS interop doesn't always
// statically detect for named imports — importing the default (the whole
// CJS `exports` object) and destructuring at runtime is reliable either way.
const { GarminConnect } = GarminConnectModule as unknown as {
  GarminConnect: new (credentials?: { username: string; password: string }) => InstanceType<
    typeof import('garmin-connect').GarminConnect
  >;
};

// Kept as loosely-typed local shapes rather than importing garmin-connect's
// internal dist/garmin/types/* paths, which aren't part of its declared
// public API surface (only `./dist/index.d.ts` is) and would tie us to its
// internal file layout across version bumps.
export interface StoredGarminTokens {
  oauth1: Record<string, unknown>;
  oauth2: Record<string, unknown>;
}

interface RawGarminActivity {
  activityId: number | string;
  activityType?: { typeKey?: string };
  distance?: number;
  duration?: number;
  averageHR?: number;
  startTimeGMT?: string;
}

export interface UnofficialActivitySummary {
  garminActivityId: string;
  sportType: SportType;
  distanceMeters: number;
  durationSeconds: number;
  avgHeartRate: number | null;
  startTime: string;
}

const RUNNING_TYPE_KEYS = new Set([
  'running',
  'street_running',
  'trail_running',
  'treadmill_running',
  'track_running',
  'indoor_running',
]);
const CYCLING_TYPE_KEYS = new Set([
  'cycling',
  'road_biking',
  'mountain_biking',
  'indoor_cycling',
  'virtual_ride',
  'gravel_cycling',
]);
const SWIMMING_TYPE_KEYS = new Set(['swimming', 'lap_swimming', 'open_water_swimming']);

export function toSportType(typeKey: string | undefined): SportType {
  if (!typeKey) return 'other';
  if (RUNNING_TYPE_KEYS.has(typeKey)) return 'running';
  if (CYCLING_TYPE_KEYS.has(typeKey)) return 'cycling';
  if (SWIMMING_TYPE_KEYS.has(typeKey)) return 'swimming';
  return 'other';
}

export function toSummary(activity: RawGarminActivity): UnofficialActivitySummary {
  return {
    garminActivityId: String(activity.activityId),
    sportType: toSportType(activity.activityType?.typeKey),
    distanceMeters: activity.distance ?? 0,
    durationSeconds: Math.round(activity.duration ?? 0),
    avgHeartRate: activity.averageHR ? Math.round(activity.averageHR) : null,
    startTime: activity.startTimeGMT ? new Date(`${activity.startTimeGMT}Z`).toISOString() : new Date().toISOString(),
  };
}

/**
 * Unofficial Garmin Connect login: authenticates directly with the user's
 * normal Garmin Connect email/password (no Garmin Developer Program
 * approval needed), unlike RealGarminClient which requires the official
 * Health API. This trades official support for immediacy: it uses Garmin's
 * consumer web session (via the `garmin-connect` npm package) rather than a
 * sanctioned OAuth1.0a Health API grant, so it can break if Garmin changes
 * their login flow, doesn't support accounts with MFA enabled, and isn't
 * eligible for Garmin's webhook push/ping delivery (activities must be
 * pulled via `sync`, see garmin.unofficial.routes.ts).
 *
 * The password is used only transiently to establish a session; only the
 * resulting OAuth1/OAuth2 session tokens are persisted (see
 * garmin.tokens.repo.ts), and refreshOauth2Token() lets the session keep
 * working long after the password itself is used, without asking again.
 */
export async function loginWithGarminCredentials(
  email: string,
  password: string
): Promise<{ tokens: StoredGarminTokens; garminUserId: string }> {
  const client = new GarminConnect({ username: email, password });
  try {
    await client.login();
  } catch (err) {
    throw new BadRequestError(
      'No se pudo iniciar sesión en Garmin Connect. Verifica tu email/contraseña, y si tienes verificación en dos pasos activada, desactívala temporalmente para conectar.'
    );
  }

  const tokens = client.exportToken() as unknown as StoredGarminTokens;
  const profile = await client.getUserProfile();
  const garminUserId = String((profile as { profileId?: unknown; userName?: unknown }).profileId ?? email);

  return { tokens, garminUserId };
}

export interface FetchActivitiesResult {
  activities: UnofficialActivitySummary[];
  /** Garmin's OAuth2 session token is short-lived and auto-refreshed off the
   * long-lived OAuth1 token during the request; the caller should persist
   * this back so the next sync doesn't need to refresh from scratch. */
  refreshedTokens: StoredGarminTokens;
}

export async function fetchRecentActivities(tokens: StoredGarminTokens, limit = 20): Promise<FetchActivitiesResult> {
  const client = new GarminConnect();
  client.loadToken(tokens.oauth1 as never, tokens.oauth2 as never);
  const activities = await client.getActivities(0, limit);
  return {
    activities: activities.map(toSummary),
    refreshedTokens: client.exportToken() as unknown as StoredGarminTokens,
  };
}
