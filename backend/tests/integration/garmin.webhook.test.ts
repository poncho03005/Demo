import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, registerAndLogin } from './helpers.js';

describe('POST /dev/garmin/simulate-webhook', () => {
  it('awards xp and coins for a simulated running activity', async () => {
    const { token } = await registerAndLogin('sim-run');

    const res = await request(app)
      .post('/dev/garmin/simulate-webhook')
      .set('Authorization', `Bearer ${token}`)
      .send({ sportType: 'running', distanceMeters: 5000, durationSeconds: 1800, avgHeartRate: 150 });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe('processed');
    expect(res.body.xp).toBeGreaterThan(0);
    expect(res.body.coins).toBeGreaterThan(0);

    const progression = await request(app)
      .get('/me/progression')
      .set('Authorization', `Bearer ${token}`);
    expect(progression.body.totalXp).toBe(res.body.xp);
    expect(progression.body.coinBalance).toBe(res.body.coins);
  });

  it('is idempotent for a repeated garminActivityId', async () => {
    const { token } = await registerAndLogin('sim-dup');
    const payload = {
      sportType: 'cycling',
      distanceMeters: 20000,
      durationSeconds: 3600,
      garminActivityId: 'fixed-activity-id',
    };

    const first = await request(app)
      .post('/dev/garmin/simulate-webhook')
      .set('Authorization', `Bearer ${token}`)
      .send(payload);
    expect(first.body.status).toBe('processed');

    const second = await request(app)
      .post('/dev/garmin/simulate-webhook')
      .set('Authorization', `Bearer ${token}`)
      .send(payload);
    expect(second.body.status).toBe('duplicate');

    const progression = await request(app)
      .get('/me/progression')
      .set('Authorization', `Bearer ${token}`);
    expect(progression.body.totalXp).toBe(first.body.xp);
  });

  it('rejects requests without a valid token', async () => {
    const res = await request(app)
      .post('/dev/garmin/simulate-webhook')
      .send({ sportType: 'running', distanceMeters: 1000, durationSeconds: 300 });
    expect(res.status).toBe(401);
  });

  it('appears in the activity list and detail endpoints', async () => {
    const { token } = await registerAndLogin('sim-list');
    const sim = await request(app)
      .post('/dev/garmin/simulate-webhook')
      .set('Authorization', `Bearer ${token}`)
      .send({ sportType: 'swimming', distanceMeters: 1000, durationSeconds: 1200 });

    const list = await request(app).get('/activities').set('Authorization', `Bearer ${token}`);
    expect(list.body.activities).toHaveLength(1);

    const detail = await request(app)
      .get(`/activities/${sim.body.activityId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(detail.status).toBe(200);
    expect(detail.body.activity.sportType).toBe('swimming');
  });
});
