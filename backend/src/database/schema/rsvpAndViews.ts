import { pgTable, uuid, text, integer, timestamp, index } from 'drizzle-orm/pg-core';
import { invitations } from './invitations.js';
import type { AttendanceStatus } from '../../types/domain.js';

export const rsvpResponses = pgTable(
  'rsvp_responses',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    invitationId: uuid('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'cascade' }),
    guestName: text('guest_name').notNull(),
    phone: text('phone'),
    attendance: text('attendance').$type<AttendanceStatus>().notNull(),
    guestCount: integer('guest_count').notNull().default(1),
    message: text('message'),
    ipHash: text('ip_hash'),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('rsvp_responses_invitation_id_idx').on(table.invitationId),
    index('rsvp_responses_attendance_idx').on(table.attendance),
    index('rsvp_responses_created_at_idx').on(table.createdAt),
  ]
);

export const invitationViews = pgTable(
  'invitation_views',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    invitationId: uuid('invitation_id')
      .notNull()
      .references(() => invitations.id, { onDelete: 'cascade' }),
    visitorHash: text('visitor_hash').notNull(),
    referrer: text('referrer'),
    deviceType: text('device_type').notNull().default('desktop'),
    viewedAt: timestamp('viewed_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('invitation_views_invitation_id_idx').on(table.invitationId),
    index('invitation_views_visitor_hash_idx').on(table.visitorHash),
    index('invitation_views_viewed_at_idx').on(table.viewedAt),
  ]
);
