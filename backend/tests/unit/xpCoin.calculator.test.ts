import { describe, expect, it } from 'vitest';
import { computeIntensityFactor, computeReward } from '../../src/modules/activities/xpCoin.calculator.js';

describe('computeIntensityFactor', () => {
  it('returns neutral 1.0 when no heart rate is provided', () => {
    expect(computeIntensityFactor(null)).toBe(1.0);
    expect(computeIntensityFactor(undefined)).toBe(1.0);
  });

  it('clamps to the minimum factor for low heart rate', () => {
    expect(computeIntensityFactor(50)).toBeCloseTo(0.8, 5);
  });

  it('clamps to the maximum factor for very high heart rate', () => {
    expect(computeIntensityFactor(200)).toBeCloseTo(1.5, 5);
  });
});

describe('computeReward', () => {
  it('rewards a 5km run at moderate effort', () => {
    const result = computeReward({
      sportType: 'running',
      distanceMeters: 5000,
      durationSeconds: 1800, // 30 min
      avgHeartRate: 150, // 150/190 = ~0.789 -> factor ~1.205
    });
    // xp = (5*10 + 30*1) * 1.205263... = 80 * 1.205263 = 96.42 -> round 96
    expect(result.xp).toBe(96);
    expect(result.coins).toBe(Math.round(result.xp * 0.2) + 5);
  });

  it('rewards swimming more per km than running', () => {
    const run = computeReward({ sportType: 'running', distanceMeters: 1000, durationSeconds: 600, avgHeartRate: null });
    const swim = computeReward({ sportType: 'swimming', distanceMeters: 1000, durationSeconds: 600, avgHeartRate: null });
    expect(swim.xp).toBeGreaterThan(run.xp);
  });

  it('rewards cycling less per km than running', () => {
    const run = computeReward({ sportType: 'running', distanceMeters: 10000, durationSeconds: 3000, avgHeartRate: null });
    const ride = computeReward({ sportType: 'cycling', distanceMeters: 10000, durationSeconds: 3000, avgHeartRate: null });
    expect(ride.xp).toBeLessThan(run.xp);
  });

  it('never returns negative xp or coins', () => {
    const result = computeReward({ sportType: 'running', distanceMeters: 0, durationSeconds: 1, avgHeartRate: null });
    expect(result.xp).toBeGreaterThanOrEqual(0);
    expect(result.coins).toBeGreaterThanOrEqual(0);
  });
});
