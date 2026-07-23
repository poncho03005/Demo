import { describe, expect, it } from 'vitest';
import request from 'supertest';
import runningFixture from '../fixtures/garmin/running_activity.json' with { type: 'json' };
import swimmingFixture from '../fixtures/garmin/swimming_activity.json' with { type: 'json' };
import cyclingFixture from '../fixtures/garmin/cycling_activity.json' with { type: 'json' };
import { app, registerAndLogin } from './helpers.js';
import { saveGarminConnection } from '../../src/modules/garmin/garmin.tokens.repo.js';

describe('POST /webhooks/garmin/activities (push model, real payload shapes)', () => {
  it('processes running/swimming/cycling fixture payloads for a connected user', async () => {
    const { token, userId } = await registerAndLogin('push-fixtures');
    const garminUserId = 'mock-garmin-user-fixture';
    saveGarminConnection(userId, garminUserId, 'fake-access-token', 'fake-access-secret');

    const res = await request(app)
      .post('/webhooks/garmin/activities')
      .send({ activities: [runningFixture, swimmingFixture, cyclingFixture] });

    expect(res.status).toBe(200);
    expect(res.body.processed).toBe(3);

    const list = await request(app).get('/activities').set('Authorization', `Bearer ${token}`);
    expect(list.body.activities).toHaveLength(3);
    const sports = list.body.activities.map((a: { sportType: string }) => a.sportType).sort();
    expect(sports).toEqual(['cycling', 'running', 'swimming']);
  });

  it('skips activities for an unknown/unconnected Garmin user without erroring', async () => {
    const res = await request(app)
      .post('/webhooks/garmin/activities')
      .send({
        activities: [{ ...runningFixture, userId: 'never-connected-garmin-user', summaryId: 'orphan-001' }],
      });
    expect(res.status).toBe(200);
    expect(res.body.processed).toBe(0);
  });
});
