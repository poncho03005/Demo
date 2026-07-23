import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sqlite } from './client.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function runMigrations() {
  const migrationsDir = path.join(__dirname, 'migrations');
  const files = fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
    sqlite.exec(sql);
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runMigrations();
  console.log('Migrations applied.');
}
