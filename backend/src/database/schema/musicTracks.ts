import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';

export const musicTracks = pgTable(
  'music_tracks',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    artist: text('artist').notNull().default('Unknown Artist'),
    category: text('category').notNull(),
    source: text('source').$type<'library' | 'upload'>().notNull().default('upload'),
    audioUrl: text('audio_url').notNull(),
    storageKey: text('storage_key'),
    storageProvider: text('storage_provider').notNull().default('library'),
    durationSeconds: integer('duration_seconds').notNull().default(0),
    fileSizeBytes: integer('file_size_bytes'),
    mimeType: text('mime_type').notNull().default('audio/mpeg'),
    license: text('license').notNull().default('Personal Uploaded Track'),
    attribution: text('attribution'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('music_tracks_category_idx').on(table.category),
    index('music_tracks_source_idx').on(table.source),
  ]
);
