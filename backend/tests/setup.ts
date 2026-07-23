import { runMigrations } from '../src/db/migrate.js';
import { seedShopItems } from '../src/db/seeds/001_shop_items.js';

runMigrations();
seedShopItems();
