/* VeerGame Clone — Database Client (Cloudflare D1 / SQLite) */

import { drizzle } from 'drizzle-orm/d1';
import * as schema from './schema';

// Cloudflare D1 binding types (available at runtime in Pages/Workers)
export interface Env {
  DB: D1Database;
  SESSIONS: KVNamespace;
  RATE_LIMIT: KVNamespace;
  FILES: R2Bucket;
}

// Create drizzle instance for Cloudflare Pages
export function createDb(env: Env) {
  return drizzle(env.DB, { schema });
}

// Type helpers
export type Db = ReturnType<typeof createDb>;
export type Schema = typeof schema;

// Default export for convenience (used at runtime with env)
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const db: any = null;

// For local development only — gracefully handles missing better-sqlite3
let localDb: Db | null = null;

export function getLocalDb(): Db | null {
  if (localDb) return localDb;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { drizzle: drizzleSqlite } = require('drizzle-orm/better-sqlite3');
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const Database = require('better-sqlite3');
    const sqlite = new Database('dev.db');
    localDb = drizzleSqlite(sqlite, { schema });
    return localDb;
  } catch {
    return null;
  }
}