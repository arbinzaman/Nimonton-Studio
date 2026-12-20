import { Router } from 'express';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { getDb } from '../../database/index.js';
import { appSettings } from '../../database/schema/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { sendSuccess } from '../../utils/response.js';
import { requireOwner } from '../../middleware/auth.middleware.js';
import { verifyCsrf } from '../../middleware/csrf.middleware.js';

const updateSettingsSchema = z.object({
  studioName: z.string().min(1).max(120).optional(),
  defaultLanguage: z.enum(['bn', 'en', 'bilingual']).optional(),
  defaultMusicVolume: z.number().min(0).max(1).optional(),
  ownerDisplayName: z.string().min(1).max(120).optional(),
  contactEmail: z.string().email().nullable().optional().or(z.literal('')),
  seoDefaultDescription: z.string().max(300).optional(),
  rsvpNotificationsEnabled: z.boolean().optional(),
});

async function getOrCreateSettings() {
  const db = getDb();
  const existing = await db.select().from(appSettings).limit(1);
  if (existing[0]) return existing[0];
  const [created] = await db.insert(appSettings).values({}).returning();
  return created;
}

export const settingsRouter = Router();

settingsRouter.use(requireOwner);

settingsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const settings = await getOrCreateSettings();
    return sendSuccess(res, settings);
  })
);

settingsRouter.patch(
  '/',
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const body = updateSettingsSchema.parse(req.body);
    const current = await getOrCreateSettings();
    const db = getDb();

    const [updated] = await db
      .update(appSettings)
      .set({
        ...(body.studioName !== undefined ? { studioName: body.studioName } : {}),
        ...(body.defaultLanguage !== undefined ? { defaultLanguage: body.defaultLanguage } : {}),
        ...(body.defaultMusicVolume !== undefined
          ? { defaultMusicVolume: body.defaultMusicVolume }
          : {}),
        ...(body.ownerDisplayName !== undefined
          ? { ownerDisplayName: body.ownerDisplayName }
          : {}),
        ...(body.contactEmail !== undefined
          ? { contactEmail: body.contactEmail || null }
          : {}),
        ...(body.seoDefaultDescription !== undefined
          ? { seoDefaultDescription: body.seoDefaultDescription }
          : {}),
        ...(body.rsvpNotificationsEnabled !== undefined
          ? { rsvpNotificationsEnabled: body.rsvpNotificationsEnabled }
          : {}),
        updatedAt: new Date(),
      })
      .where(eq(appSettings.id, current.id))
      .returning();

    return sendSuccess(res, updated);
  })
);
