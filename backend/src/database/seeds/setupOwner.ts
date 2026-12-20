import 'dotenv/config';
import { eq } from 'drizzle-orm';
import { getDb } from '../index.js';
import { appSettings, owner } from '../schema/index.js';
import { hashPassword } from '../../utils/password.js';

async function main() {
  const email = (process.env.OWNER_EMAIL || '').trim().toLowerCase();
  const password = process.env.OWNER_PASSWORD || '';
  const name = (process.env.OWNER_NAME || 'Studio Owner').trim();

  if (!email || !password) {
    console.error('OWNER_EMAIL and OWNER_PASSWORD must be set in backend/.env before running owner:setup.');
    process.exit(1);
  }
  if (password.length < 10) {
    console.error('OWNER_PASSWORD must be at least 10 characters long.');
    process.exit(1);
  }

  const db = getDb();
  const existing = await db.select().from(owner).where(eq(owner.email, email)).limit(1);

  if (existing[0]) {
    console.log(`Owner account already exists for ${email}. Skipping creation.`);
  } else {
    const anyOwner = await db.select({ id: owner.id }).from(owner).limit(1);
    if (anyOwner[0]) {
      console.error('A single owner account already exists in the database. Use owner:reset-password to update credentials.');
      process.exit(1);
    }
    const passwordHash = await hashPassword(password);
    await db.insert(owner).values({
      email,
      name,
      passwordHash,
    });
    console.log(`Created single owner account for ${email}.`);
  }

  const settings = await db.select().from(appSettings).limit(1);
  if (!settings[0]) {
    await db.insert(appSettings).values({
      studioName: 'Nimonton Studio',
      ownerDisplayName: name,
      contactEmail: email,
    });
    console.log('Initialized default app_settings record.');
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('owner:setup failed:', err);
    process.exit(1);
  });
