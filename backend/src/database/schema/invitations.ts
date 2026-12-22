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
import { owner } from './owner.js';
import type {
  InvitationContent,
  InvitationDesign,
  InvitationStatus,
  LanguageMode,
  MusicSettings,
  PaymentStatus,
} from '../../types/domain.js';

export const invitations = pgTable(
  'invitations',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    ownerId: uuid('owner_id').references(() => owner.id, { onDelete: 'cascade' }),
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
    paymentStatus: text('payment_status').$type<PaymentStatus>().notNull().default('unpaid'),
    paymentAmountBdt: integer('payment_amount_bdt').notNull().default(600),
    paymentRef: text('payment_ref'),
    paymentNote: text('payment_note'),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    archivedAt: timestamp('archived_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('invitations_slug_unique').on(table.slug),
    index('invitations_owner_id_idx').on(table.ownerId),
    index('invitations_status_idx').on(table.status),
    index('invitations_payment_status_idx').on(table.paymentStatus),
    index('invitations_updated_at_idx').on(table.updatedAt),
  ]
);
