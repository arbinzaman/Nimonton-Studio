import { pgTable, uuid, text, boolean, real, timestamp } from 'drizzle-orm/pg-core';
import type { LanguageMode } from '../../types/domain.js';

export const appSettings = pgTable('app_settings', {
  id: uuid('id').defaultRandom().primaryKey(),
  studioName: text('studio_name').notNull().default('Nimonton Studio'),
  defaultLanguage: text('default_language').$type<LanguageMode>().notNull().default('bilingual'),
  defaultMusicVolume: real('default_music_volume').notNull().default(0.65),
  ownerDisplayName: text('owner_display_name').notNull().default('Studio Owner'),
  contactEmail: text('contact_email'),
  seoDefaultDescription: text('seo_default_description')
    .notNull()
    .default('Bespoke Bengali & English digital invitations crafted in Nimonton Studio.'),
  rsvpNotificationsEnabled: boolean('rsvp_notifications_enabled').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
