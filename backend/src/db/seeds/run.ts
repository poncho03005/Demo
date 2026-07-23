import { runMigrations } from '../migrate.js';
import { seedShopItems } from './001_shop_items.js';

runMigrations();
seedShopItems();
console.log('Seed complete.');
