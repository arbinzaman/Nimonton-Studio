import {
  pgTable,
  uuid,
  text,
  integer,
  jsonb,
  timestamp,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { templates } from './templates.js';
import { musicTracks } from './musicTracks.js';
import type {
  InvitationContent,
  InvitationDesign,
  InvitationStatus,
  LanguageMode,
  MusicSettings,
} from '../../types/domain.js';

export const invitations = pgTable(
  'invitations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    templateId: uuid('template_id').references(() => templates.id, { onDelete: 'set null' }),
    slug: text('slug').notNull(),
    title: text('title').notNull(),
    status: text('status').$type<InvitationStatus>().notNull().default('draft'),
    languageMode: text('language_mode').$type<LanguageMode>().notNull().default('bilingual'),
    eventCategory: text('event_category').notNull().default('Wedding'),
    eventDate: text('event_date'),
    eventTime: text('event_time'),
    coverImageUrl: text('cover_image_url'),
    content: jsonb('content').$type<InvitationContent>().notNull(),
    design: jsonb('design').$type<InvitationDesign>().notNull(),
    musicTrackId: uuid('music_track_id').references(() => musicTracks.id, {
      onDelete: 'set null',
    }),
    musicSettings: jsonb('music_settings')
      .$type<MusicSettings>()
      .notNull()
      .default({ enabled: false, volume: 0.65, autoplay: true, showPlayer: true }),
    version: integer('version').notNull().default(1),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    archivedAt: timestamp('archived_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('invitations_slug_unique').on(table.slug),
    index('invitations_status_idx').on(table.status),
    index('invitations_updated_at_idx').on(table.updatedAt),
  ]
);
