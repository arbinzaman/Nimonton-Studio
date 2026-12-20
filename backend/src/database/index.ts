import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { sql } from 'drizzle-orm';
import * as schema from './schema/index.js';
import { env } from '../config/env.js';
import { Errors } from '../utils/errors.js';

export type Database = ReturnType<typeof drizzle<typeof schema>>;

let dbInstance: Database | null = null;
let testDbInstance: Database | null = null;

export function setDbForTesting(db: Database | null) {
  if (!env.isTest) {
    throw new Error('setDbForTesting can only be called when NODE_ENV=test');
  }
  testDbInstance = db;
}

export function getDb(): Database {
  if (testDbInstance) {
    return testDbInstance;
  }
  if (!env.DATABASE_URL) {
    throw Errors.serviceUnavailable(
      'Database is not configured. Set DATABASE_URL in backend/.env to your Neon PostgreSQL connection string.'
    );
  }
  if (!dbInstance) {
    const client = neon(env.DATABASE_URL);
    dbInstance = drizzle(client, { schema });
  }
  return dbInstance;
}

export async function checkDatabaseHealth(): Promise<'connected' | 'unconfigured' | 'error'> {
  if (testDbInstance) {
    try {
      await testDbInstance.execute(sql`SELECT 1`);
      return 'connected';
    } catch {
      return 'error';
    }
  }
  if (!env.DATABASE_URL) {
    return 'unconfigured';
  }
  try {
    const db = getDb();
    await db.execute(sql`SELECT 1`);
    return 'connected';
  } catch {
    return 'error';
  }
}
