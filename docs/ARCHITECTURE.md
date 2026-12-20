# System Architecture — Nimonton Studio

## High-Level Architecture

Nimonton Studio enforces a strict separation between the presentation tier (**Next.js App Router**) and the business logic/database tier (**Express.js REST API**). No Next.js API routes or Server Actions contain business logic or database access.

```mermaid
flowchart LR
  Guest["Guest Browser"] --> Frontend["Next.js Frontend (Vercel)"]
  Owner["Owner Browser"] --> Frontend
  Frontend -- "REST JSON + HttpOnly Cookie + X-CSRF-Token" --> Backend["Express.js API (Render / Railway)"]
  Backend --> Neon["Neon Serverless PostgreSQL"]
  Backend --> Storage["Cloudinary / Cloudflare R2"]
  Guest -- "Audio Stream" --> StaticAudio["Built-in CC0 Library Audio / Storage URL"]
```

## Security Model (Single-Owner)

1. **No Public Registration**: The single owner is provisioned offline via `npm run owner:setup` using environment variables. There is no `/auth/register` endpoint.
2. **Password Hashing**: `bcryptjs` (cost factor 12). Plain-text passwords are never logged or stored.
3. **Database-Backed Sessions**: CSPRNG 32-byte tokens; only SHA-256 hashes are stored in `owner_sessions`. Revoking a session (`logout` or `change-password`) invalidates it immediately.
4. **Cookie Flags**:
   - Production: `HttpOnly; Secure; SameSite=None; Path=/` (supports cross-origin Vercel ↔ Render/Railway requests with `credentials: 'include'`).
   - Development: `HttpOnly; SameSite=Lax; Path=/`.
5. **Stateless HMAC CSRF Protection**: `csrfToken = HMAC-SHA256(AUTH_SECRET, "csrf:" + sessionId)`. Returned in JSON on `/auth/login` and `/auth/me`, stored in memory inside `apiClient.ts`, and sent as `X-CSRF-Token` on all mutating owner requests. Verified with `crypto.timingSafeEqual` alongside an `Origin` check in production.
6. **Public Endpoint Privacy**: `/api/v1/public/:slug`, `/view`, and `/rsvp` strictly query `WHERE status = 'published'`. Draft and archived invitations return `404 Not Found`.

## Autosave Architecture

`useAutosave.ts` implements:
- **1200ms debouncing** to minimize redundant PATCH writes during rapid typing.
- **Serialized in-flight queue** so concurrent edits never overwrite newer state out-of-order.
- **`sessionStorage` backup** for crash/refresh recovery banner.
- **`beforeunload` guard** warning before closing the tab with pending edits.
- **Explicit error retry** if a network failure occurs.

## Storage Adapter Pattern

`backend/src/services/storage.service.ts` abstracts three providers behind `uploadFile()` and `deleteStoredFile()`:
- `cloudinary`: Streams buffers directly to Cloudinary (`resource_type: 'image' | 'video'` for audio).
- `r2`: Uses `@aws-sdk/client-s3` targeting Cloudflare R2's S3-compatible endpoint.
- `local`: Explicitly restricted to `NODE_ENV !== 'production'` for local development and automated testing. Rejected in production.
