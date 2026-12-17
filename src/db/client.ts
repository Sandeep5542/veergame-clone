/* VeerGame Clone — Database Client (D1 / SQLite) */

import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';

// Cloudflare D1 binding types (available at runtime)
export interface Env {
  DB: D1Database;
  SESSIONS: KVNamespace;
  RATE_LIMIT: KVNamespace;
  FILES: R2Bucket;
}

// Create drizzle instance for Cloudflare Workers/Pages
export function createDb(env: Env) {
  return drizzle(env.DB, { schema });
}

// Type helpers
export type Db = ReturnType<typeof createDb>;
export type Schema = typeof schema;

// For local development with better-sqlite3 (separate entry point)
// This won't be bundled in Cloudflare deployment
let localDb: Db | null = null;

export function getLocalDb(): Db {
  if (!localDb) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { drizzle: drizzleSqlite } = require('drizzle-orm/better-sqlite3');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Database = require('better-sqlite3');
    const sqlite = new Database('dev.db');
    localDb = drizzleSqlite(sqlite, { schema });
  }
  return localDb;
}