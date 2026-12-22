import fs from 'node:fs';
import path from 'node:path';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import * as schema from '../src/database/schema/index.js';
import { setDbForTesting, type Database } from '../src/database/index.js';
import { owner, appSettings } from '../src/database/schema/index.js';
import { hashPassword } from '../src/utils/password.js';

export const TEST_OWNER = {
  email: 'owner@nimonton.test',
  password: 'StrongPassword#2026',
  name: 'Arbin Studio Owner',
};

export async function createTestDatabase() {
  const client = new PGlite();
  const migrationsDir = path.resolve(process.cwd(), 'src/database/migrations');
  const sqlFiles = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  for (const file of sqlFiles) {
    const raw = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    const statements = raw
      .split('--> statement-breakpoint')
      .map((s) => s.trim())
      .filter(Boolean);
    for (const stmt of statements) {
      await client.exec(stmt);
    }
  }

  const db = drizzle(client, { schema });
  setDbForTesting(db as unknown as Database);

  const passwordHash = await hashPassword(TEST_OWNER.password);
  await db.insert(owner).values({
    email: TEST_OWNER.email,
    name: TEST_OWNER.name,
    role: 'admin',
    passwordHash,
  });
  await db.insert(appSettings).values({
    studioName: 'Nimonton Studio',
    ownerDisplayName: TEST_OWNER.name,
    contactEmail: TEST_OWNER.email,
  });

  return {
    db,
    client,
    async close() {
      setDbForTesting(null);
      await client.close();
    },
  };
}
