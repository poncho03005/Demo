import request from 'supertest';
import { createApp } from '../../src/app.js';

export const app = createApp();

export async function registerAndLogin(emailSuffix: string) {
  const email = `user-${emailSuffix}-${Math.random().toString(36).slice(2)}@example.com`;
  const res = await request(app).post('/auth/register').send({
    email,
    password: 'super-secret-password',
    displayName: `Test User ${emailSuffix}`,
  });
  return { token: res.body.token as string, userId: res.body.user.id as string, email };
}
