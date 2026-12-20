import {
  pgTable,
  uuid,
  text,
  integer,
  jsonb,
  timestamp,
  index,
} from 'drizzle-orm/pg-core';
import { invitations } from './invitations.js';
import type { MediaRole } from '../../types/domain.js';

export const invitationMedia = pgTable(
  'invitation_media',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    invitationId: uuid('invitation_id').references(() => invitations.id, {
      onDelete: 'cascade',
    }),
    role: text('role').$type<MediaRole>().notNull().default('gallery'),
    url: text('url').notNull(),
    storageKey: text('storage_key').notNull(),
    storageProvider: text('storage_provider').notNull(),
    originalFilename: text('original_filename').notNull(),
    mimeType: text('mime_type').notNull(),
    sizeBytes: integer('size_bytes').notNull(),
    width: integer('width'),
    height: integer('height'),
    focalPoint: jsonb('focal_point')
      .$type<{ x: number; y: number; zoom: number }>()
      .notNull()
      .default({ x: 50, y: 50, zoom: 1 }),
    captionEn: text('caption_en'),
    captionBn: text('caption_bn'),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('invitation_media_invitation_id_idx').on(table.invitationId),
    index('invitation_media_role_idx').on(table.role),
  ]
);
