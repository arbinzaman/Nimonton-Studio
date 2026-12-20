import {
  pgTable,
  uuid,
  text,
  boolean,
  integer,
  jsonb,
  timestamp,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import type {
  InvitationContent,
  InvitationDesign,
  LanguageMode,
  ThumbnailStyle,
} from '../../types/domain.js';

export const templates = pgTable(
  'templates',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    slug: text('slug').notNull(),
    name: text('name').notNull(),
    nameBn: text('name_bn').notNull(),
    category: text('category').notNull(),
    tags: jsonb('tags').$type<string[]>().notNull().default([]),
    description: text('description').notNull(),
    descriptionBn: text('description_bn').notNull(),
    supportedLanguages: jsonb('supported_languages')
      .$type<LanguageMode[]>()
      .notNull()
      .default(['en', 'bn', 'bilingual']),
    isFavorite: boolean('is_favorite').notNull().default(false),
    isFeatured: boolean('is_featured').notNull().default(false),
    thumbnailStyle: jsonb('thumbnail_style').$type<ThumbnailStyle>().notNull(),
    defaultContent: jsonb('default_content').$type<InvitationContent>().notNull(),
    defaultDesign: jsonb('default_design').$type<InvitationDesign>().notNull(),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex('templates_slug_unique').on(table.slug),
    index('templates_category_idx').on(table.category),
    index('templates_favorite_idx').on(table.isFavorite),
  ]
);
