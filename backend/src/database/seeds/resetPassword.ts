import 'dotenv/config';
import { eq, isNull, and } from 'drizzle-orm';
import { getDb } from '../index.js';
import { owner, ownerSessions } from '../schema/index.js';
import { hashPassword } from '../../utils/password.js';

async function main() {
  const email = (process.env.OWNER_EMAIL || '').trim().toLowerCase();
  const newPassword = process.env.OWNER_PASSWORD || '';

  if (!email || !newPassword) {
    console.error('OWNER_EMAIL and OWNER_PASSWORD must be set in backend/.env.');
    process.exit(1);
  }
  if (newPassword.length < 10) {
    console.error('OWNER_PASSWORD must be at least 10 characters long.');
    process.exit(1);
  }

  const db = getDb();
  const rows = await db.select().from(owner).where(eq(owner.email, email)).limit(1);
  const record = rows[0];

  if (!record) {
    console.error(`No owner found with email ${email}. Run npm run owner:setup first.`);
    process.exit(1);
  }

  const passwordHash = await hashPassword(newPassword);
  await db
    .update(owner)
    .set({ passwordHash, updatedAt: new Date() })
    .where(eq(owner.id, record.id));

  await db
    .update(ownerSessions)
    .set({ revokedAt: new Date() })
    .where(and(eq(ownerSessions.ownerId, record.id), isNull(ownerSessions.revokedAt)));

  console.log(`Password updated and all active sessions revoked for ${email}.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('owner:reset-password failed:', err);
    process.exit(1);
  });
