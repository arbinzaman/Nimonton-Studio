# REST API Documentation — Nimonton Studio

Base URL: `/api/v1`

Standard success envelope:
```json
{ "success": true, "data": { ... }, "meta": { "total": 10 } }
```

Standard error envelope:
```json
{ "success": false, "error": { "code": "UNAUTHORIZED", "message": "..." } }
```

Owner mutating requests (`POST`, `PATCH`, `PUT`, `DELETE`) require **both**:
1. Valid `nimonton_session` HttpOnly cookie.
2. `X-CSRF-Token` header returned by `/auth/login` or `/auth/me`.

---

## Health

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Public | Returns service status, uptime, storage provider, and live DB connectivity (`connected`, `unconfigured`, `error`). |

## Authentication

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/login` | Public (rate-limited: 10 / 15m) | Validates owner email/password, sets HttpOnly cookie, returns `{ owner, csrfToken }`. |
| `POST` | `/api/v1/auth/logout` | Cookie | Revokes session in DB and clears cookie. |
| `GET` | `/api/v1/auth/me` | Owner | Returns current `{ owner, csrfToken }`. |
| `POST` | `/api/v1/auth/change-password` | Owner + CSRF | Verifies current password, updates hash, revokes all old sessions, issues fresh session & `csrfToken`. |

## Templates

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/templates` | Public | Query params: `search`, `category`, `language`, `favorite=true`. |
| `GET` | `/api/v1/templates/:id` | Public | Lookup by UUID or slug. |
| `PATCH` | `/api/v1/templates/:id/favorite` | Owner + CSRF | Toggles favorite flag on template. |

## Invitations

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/invitations` | Owner | Query params: `status` (`all`, `draft`, `published`, `archived`), `search`. Includes `viewCount` & `rsvpCount`. |
| `POST` | `/api/v1/invitations` | Owner + CSRF | Creates a new draft (optionally cloning `templateId` deeply without mutating template). |
| `GET` | `/api/v1/invitations/:id` | Owner | Returns full invitation with ordered `media` and attached `musicTrack`. |
| `PATCH` | `/api/v1/invitations/:id` | Owner + CSRF | Partial/full update (title, slug, content, design, music, dates); increments `version`. |
| `POST` | `/api/v1/invitations/:id/publish` | Owner + CSRF | Sets `status = 'published'`. |
| `POST` | `/api/v1/invitations/:id/unpublish` | Owner + CSRF | Sets `status = 'draft'`, immediately revoking public access. |
| `POST` | `/api/v1/invitations/:id/archive` | Owner + CSRF | Sets `status = 'archived'`, revoking public access. |
| `POST` | `/api/v1/invitations/:id/duplicate` | Owner + CSRF | Clones invitation + media metadata into a new draft with unique slug. |
| `DELETE` | `/api/v1/invitations/:id` | Owner + CSRF | Deletes invitation and unreferenced external media files. |

## Media

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/media` | Owner | Filter by `invitationId` and `role` (`cover`, `gallery`, `decorative`). |
| `POST` | `/api/v1/media/upload` | Owner + CSRF | Multipart `file` (`jpeg/png/webp/avif`, max 10 MB), optional `invitationId`, `role`. |
| `PATCH` | `/api/v1/media/:id` | Owner + CSRF | Updates `role`, `focalPoint`, `captionEn`, `captionBn`, `sortOrder`. |
| `DELETE` | `/api/v1/media/:id` | Owner + CSRF | Deletes DB record and unreferenced stored object; clears `coverImageUrl` if matching. |

## Music

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/music` | Public | Query params: `category`, `source` (`library` / `upload`), `search`. |
| `POST` | `/api/v1/music/upload` | Owner + CSRF | Multipart `file` (`audio/mpeg` / `.mp3` / `.wav`, max 15 MB), `title`, `artist`, `category`, `durationSeconds`. |
| `PATCH` | `/api/v1/music/:id` | Owner + CSRF | Updates metadata of uploaded track (built-in library tracks return `403`). |
| `DELETE` | `/api/v1/music/:id` | Owner + CSRF | Deletes uploaded track from storage & DB (built-in library tracks return `403`). |

## Public Guest Endpoints

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/public/:slug` | Public | Returns **only** `published` invitations with media & music metadata (`404` for draft/archived). |
| `POST` | `/api/v1/public/:slug/view` | Public (rate-limited) | Tracks view with daily-salted hashed visitor identifier & parsed device type. |
| `POST` | `/api/v1/public/:slug/rsvp` | Public (rate-limited) | Stores RSVP; rejects honeypot bots (`website` non-empty) and 10-min duplicate submissions. |

## RSVP Management (Owner)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/rsvps` | Owner | Global guest list across all invitations (`search`, `attendance`, `invitationId`). |
| `GET` | `/api/v1/rsvps/export` | Owner | Formula-safe UTF-8 CSV download of all RSVPs. |
| `GET` | `/api/v1/invitations/:id/rsvps` | Owner | Guest list for a single invitation (`search`, `attendance`). |
| `GET` | `/api/v1/invitations/:id/rsvps/export` | Owner | Formula-safe UTF-8 CSV download for a single invitation. |
| `DELETE` | `/api/v1/rsvps/:rsvpId` | Owner + CSRF | Removes an RSVP entry. |

## Analytics & Settings (Owner)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/analytics/overview` | Owner | Real SQL totals: invitations, views, unique visitors, RSVPs, headcounts, recent RSVPs, top invitations. |
| `GET` | `/api/v1/analytics/invitations/:id` | Owner | Single invitation metrics: views, unique visitors, 14-day view chart, device breakdown, RSVP counts. |
| `GET` | `/api/v1/settings` | Owner | Studio preferences (auto-creates defaults if missing). |
| `PATCH` | `/api/v1/settings` | Owner + CSRF | Updates studio preferences. |
