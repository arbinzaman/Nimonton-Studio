# Database Schema & Operations — Nimonton Studio

Managed with **Drizzle ORM** targeting **Neon Serverless PostgreSQL**.

Migration file: `backend/src/database/migrations/0000_lush_steve_rogers.sql`

## Entity-Relationship Diagram

```mermaid
erDiagram
  owner ||--o{ owner_sessions : has
  templates ||--o{ invitations : seeds
  music_tracks ||--o{ invitations : soundtrack
  invitations ||--o{ invitation_media : contains
  invitations ||--o{ rsvp_responses : receives
  invitations ||--o{ invitation_views : tracks

  owner {
    uuid id PK
    text email UK
    text name
    text password_hash
    timestamptz last_login_at
  }
  owner_sessions {
    uuid id PK
    uuid owner_id FK
    text token_hash UK
    timestamptz expires_at
    timestamptz revoked_at
  }
  templates {
    uuid id PK
    text slug UK
    text category
    jsonb default_content
    jsonb default_design
    bool is_favorite
  }
  invitations {
    uuid id PK
    uuid template_id FK
    uuid music_track_id FK
    text slug UK
    text status
    text language_mode
    jsonb content
    jsonb design
    jsonb music_settings
    int version
  }
  invitation_media {
    uuid id PK
    uuid invitation_id FK
    text role
    text url
    text storage_key
    jsonb focal_point
  }
  music_tracks {
    uuid id PK
    text title
    text category
    text source
    text audio_url
    text license
  }
  rsvp_responses {
    uuid id PK
    uuid invitation_id FK
    text guest_name
    text attendance
    int guest_count
    timestamptz created_at
  }
  invitation_views {
    uuid id PK
    uuid invitation_id FK
    text visitor_hash
    text device_type
    timestamptz viewed_at
  }
  app_settings {
    uuid id PK
    text studio_name
    text default_language
    real default_music_volume
  }
```

## Indexes & Constraints

- `owner_email_unique`, `owner_sessions_token_hash_unique`
- `templates_slug_unique`, `templates_category_idx`, `templates_favorite_idx`
- `invitations_slug_unique`, `invitations_status_idx`, `invitations_updated_at_idx`
- `invitation_media_invitation_id_idx`, `invitation_media_role_idx`
- `music_tracks_category_idx`, `music_tracks_source_idx`
- `rsvp_responses_invitation_id_idx`, `rsvp_responses_attendance_idx`, `rsvp_responses_created_at_idx`
- `invitation_views_invitation_id_idx`, `invitation_views_visitor_hash_idx`, `invitation_views_viewed_at_idx`

## Migrations & Seeding Commands

```bash
cd backend
npm run build           # Compiles schema for drizzle-kit
npm run db:generate     # Generate new migration SQL from schema changes
npm run db:migrate      # Apply migrations to Neon PostgreSQL
npm run owner:setup     # Provision single owner from OWNER_EMAIL / OWNER_PASSWORD
npm run seed:templates  # Idempotently seed 15 original invitation templates
npm run seed:music      # Idempotently seed 8 CC0 library tracks
```

## Neon Backup & Recovery

1. **Point-in-Time Restore (PITR)**: Neon automatically maintains WAL history; use **Branches → Restore** in the Neon Console to inspect or restore a snapshot to any timestamp.
2. **Logical Backup (`pg_dump`)**:
   ```bash
   pg_dump "$DATABASE_URL" --format=custom --no-owner --file="nimonton-backup-$(date +%F).dump"
   ```
3. **Restore**:
   ```bash
   pg_restore --no-owner --clean --if-exists --dbname="$DATABASE_URL" nimonton-backup-YYYY-MM-DD.dump
   ```
4. **Media Files**: Keep Cloudinary or Cloudflare R2 versioning/backups enabled separately since PostgreSQL stores only metadata and URLs.
