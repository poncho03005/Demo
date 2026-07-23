import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, registerAndLogin } from './helpers.js';

describe('POST /garmin/connect/unofficial', () => {
  it('rejects a malformed body without attempting a Garmin login', async () => {
    const { token } = await registerAndLogin('unofficial-badbody');
    const res = await request(app)
      .post('/garmin/connect/unofficial')
      .set('Authorization', `Bearer ${token}`)
      .send({ email: 'not-an-email' });
    expect(res.status).toBe(400);
  });

  it('requires authentication', async () => {
    const res = await request(app)
      .post('/garmin/connect/unofficial')
      .send({ email: 'user@example.com', password: 'hunter2' });
    expect(res.status).toBe(401);
  });
});

describe('POST /garmin/sync', () => {
  it('returns 404 when Garmin has not been connected yet', async () => {
    const { token } = await registerAndLogin('unofficial-sync-noconn');
    const res = await request(app).post('/garmin/sync').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
