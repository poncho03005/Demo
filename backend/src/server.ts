import { createApp } from './app.js';
import { env } from './config/env.js';
import { runMigrations } from './db/migrate.js';
import { seedShopItems } from './db/seeds/001_shop_items.js';
import { logger } from './shared/logger.js';

runMigrations();
seedShopItems();

const app = createApp();
app.listen(env.PORT, () => {
  logger.info(`Backend listening on port ${env.PORT}`);
});
