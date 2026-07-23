import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app, registerAndLogin } from './helpers.js';

async function grantCoins(token: string, coins: number) {
  // Award enough xp via a huge simulated activity so coins >= target for the test.
  await request(app)
    .post('/dev/garmin/simulate-webhook')
    .set('Authorization', `Bearer ${token}`)
    .send({ sportType: 'cycling', distanceMeters: coins * 5000, durationSeconds: 3600 });
}

describe('shop purchase + avatar equip flow', () => {
  it('lists shop items', async () => {
    const { token } = await registerAndLogin('shop-list');
    const res = await request(app).get('/shop/items').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.items.length).toBeGreaterThan(0);
  });

  it('rejects purchase with insufficient coins', async () => {
    const { token } = await registerAndLogin('shop-poor');
    const items = await request(app).get('/shop/items').set('Authorization', `Bearer ${token}`);
    const item = items.body.items[0];

    const res = await request(app)
      .post('/shop/purchase')
      .set('Authorization', `Bearer ${token}`)
      .send({ shopItemId: item.id });

    expect(res.status).toBe(400);
  });

  it('purchases an item, equips it, and reflects in avatar state', async () => {
    const { token } = await registerAndLogin('shop-rich');
    await grantCoins(token, 100);

    const items = await request(app).get('/shop/items').set('Authorization', `Bearer ${token}`);
    const hat = items.body.items.find((i: { category: string }) => i.category === 'hat');

    const purchase = await request(app)
      .post('/shop/purchase')
      .set('Authorization', `Bearer ${token}`)
      .send({ shopItemId: hat.id });
    expect(purchase.status).toBe(201);

    const equip = await request(app)
      .post('/me/avatar/equip')
      .set('Authorization', `Bearer ${token}`)
      .send({ slot: 'hat', shopItemId: hat.id });
    expect(equip.status).toBe(200);
    expect(equip.body.avatar.equippedHatId).toBe(hat.id);
  });

  it('rejects equipping an item the user does not own', async () => {
    const { token } = await registerAndLogin('shop-noown');
    const items = await request(app).get('/shop/items').set('Authorization', `Bearer ${token}`);
    const hat = items.body.items.find((i: { category: string }) => i.category === 'hat');

    const equip = await request(app)
      .post('/me/avatar/equip')
      .set('Authorization', `Bearer ${token}`)
      .send({ slot: 'hat', shopItemId: hat.id });
    expect(equip.status).toBe(400);
  });
});
