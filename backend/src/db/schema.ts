import { sqliteTable, text, integer, real, uniqueIndex } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  displayName: text('display_name').notNull(),
  createdAt: text('created_at').notNull().default(sql`(current_timestamp)`),
});

export const garminConnections = sqliteTable('garmin_connections', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  garminUserId: text('garmin_user_id').notNull(),
  accessToken: text('access_token').notNull(),
  accessTokenSecret: text('access_token_secret').notNull(),
  connectedAt: text('connected_at').notNull().default(sql`(current_timestamp)`),
  revokedAt: text('revoked_at'),
});

export const activities = sqliteTable(
  'activities',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id),
    garminActivityId: text('garmin_activity_id').notNull(),
    sportType: text('sport_type').notNull(), // running | swimming | cycling | other
    distanceMeters: real('distance_meters').notNull(),
    durationSeconds: integer('duration_seconds').notNull(),
    avgHeartRate: integer('avg_heart_rate'),
    startTime: text('start_time').notNull(),
    rawPayload: text('raw_payload').notNull(),
    xpAwarded: integer('xp_awarded').notNull(),
    coinsAwarded: integer('coins_awarded').notNull(),
    processedAt: text('processed_at').notNull().default(sql`(current_timestamp)`),
  },
  (table) => ({
    userActivityUnique: uniqueIndex('activities_user_garmin_activity_unique').on(
      table.userId,
      table.garminActivityId
    ),
  })
);

export const xpLedger = sqliteTable('xp_ledger', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  activityId: text('activity_id').references(() => activities.id),
  deltaXp: integer('delta_xp').notNull(),
  reason: text('reason').notNull(),
  createdAt: text('created_at').notNull().default(sql`(current_timestamp)`),
});

export const coinLedger = sqliteTable('coin_ledger', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id),
  activityId: text('activity_id').references(() => activities.id),
  deltaCoins: integer('delta_coins').notNull(),
  reason: text('reason').notNull(),
  createdAt: text('created_at').notNull().default(sql`(current_timestamp)`),
});

export const userProgression = sqliteTable('user_progression', {
  userId: text('user_id').primaryKey().references(() => users.id),
  totalXp: integer('total_xp').notNull().default(0),
  level: integer('level').notNull().default(1),
  coinBalance: integer('coin_balance').notNull().default(0),
});

export const shopItems = sqliteTable('shop_items', {
  id: text('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  category: text('category').notNull(), // hat | outfit | background | accessory
  priceCoins: integer('price_coins').notNull(),
  assetKey: text('asset_key').notNull(),
  rarity: text('rarity'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
});

export const inventory = sqliteTable(
  'inventory',
  {
    id: text('id').primaryKey(),
    userId: text('user_id').notNull().references(() => users.id),
    shopItemId: text('shop_item_id').notNull().references(() => shopItems.id),
    acquiredAt: text('acquired_at').notNull().default(sql`(current_timestamp)`),
  },
  (table) => ({
    userItemUnique: uniqueIndex('inventory_user_item_unique').on(table.userId, table.shopItemId),
  })
);

export const avatarState = sqliteTable('avatar_state', {
  userId: text('user_id').primaryKey().references(() => users.id),
  equippedHatId: text('equipped_hat_id').references(() => shopItems.id),
  equippedOutfitId: text('equipped_outfit_id').references(() => shopItems.id),
  equippedBackgroundId: text('equipped_background_id').references(() => shopItems.id),
  equippedAccessoryId: text('equipped_accessory_id').references(() => shopItems.id),
});
