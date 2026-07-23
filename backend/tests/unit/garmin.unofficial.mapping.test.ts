import { describe, expect, it } from 'vitest';
import { toSportType, toSummary } from '../../src/modules/garmin/garmin.unofficial.client.js';

describe('toSportType', () => {
  it('maps Garmin running variants to running', () => {
    expect(toSportType('street_running')).toBe('running');
    expect(toSportType('trail_running')).toBe('running');
    expect(toSportType('treadmill_running')).toBe('running');
  });

  it('maps Garmin cycling variants to cycling', () => {
    expect(toSportType('road_biking')).toBe('cycling');
    expect(toSportType('indoor_cycling')).toBe('cycling');
  });

  it('maps Garmin swimming variants to swimming', () => {
    expect(toSportType('lap_swimming')).toBe('swimming');
    expect(toSportType('open_water_swimming')).toBe('swimming');
  });

  it('falls back to other for unknown or missing type keys', () => {
    expect(toSportType('golf')).toBe('other');
    expect(toSportType(undefined)).toBe('other');
  });
});

describe('toSummary', () => {
  it('normalizes a raw Garmin activity into our activity shape', () => {
    const summary = toSummary({
      activityId: 123456789,
      activityType: { typeKey: 'street_running' },
      distance: 8200,
      duration: 2700.4,
      averageHR: 158.7,
      startTimeGMT: '2026-07-23 10:00:00',
    });

    expect(summary).toEqual({
      garminActivityId: '123456789',
      sportType: 'running',
      distanceMeters: 8200,
      durationSeconds: 2700,
      avgHeartRate: 159,
      startTime: new Date('2026-07-23 10:00:00Z').toISOString(),
    });
  });

  it('defaults missing optional fields safely', () => {
    const summary = toSummary({ activityId: 1 });
    expect(summary.sportType).toBe('other');
    expect(summary.distanceMeters).toBe(0);
    expect(summary.durationSeconds).toBe(0);
    expect(summary.avgHeartRate).toBeNull();
  });
});
