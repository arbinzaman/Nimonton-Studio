import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { asc, desc, eq } from 'drizzle-orm';
import { getDb } from '../../database/index.js';
import { musicTracks } from '../../database/schema/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { Errors } from '../../utils/errors.js';
import { sendSuccess } from '../../utils/response.js';
import { isValidUuid } from '../../utils/slug.js';
import { requireOwner } from '../../middleware/auth.middleware.js';
import { verifyCsrf } from '../../middleware/csrf.middleware.js';
import { deleteStoredFile, uploadFile } from '../../services/storage.service.js';

const ALLOWED_AUDIO_MIME = new Set([
  'audio/mpeg',
  'audio/mp3',
  'audio/x-mpeg',
  'audio/wav',
  'audio/x-wav',
]);

const uploadAudio = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = file.originalname.toLowerCase();
    if (ALLOWED_AUDIO_MIME.has(file.mimetype) || ext.endsWith('.mp3')) {
      return cb(null, true);
    }
    cb(Errors.badRequest('Only MP3 (audio/mpeg) or WAV audio files are allowed.'));
  },
});

const patchTrackSchema = z.object({
  title: z.string().min(1).max(160).optional(),
  artist: z.string().min(1).max(120).optional(),
  category: z.string().min(1).max(60).optional(),
  durationSeconds: z.number().int().min(0).max(3600).optional(),
});

const youtubeTrackSchema = z.object({
  youtubeUrl: z.string().min(5).max(500),
  title: z.string().min(1).max(160).optional(),
  artist: z.string().min(1).max(120).optional(),
  category: z.string().min(1).max(60).optional(),
});

const YT_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

function extractYoutubeVideoId(urlOrId: string): string | null {
  const trimmed = urlOrId.trim();
  if (YT_ID_REGEX.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0];
      return seg && YT_ID_REGEX.test(seg) ? seg : null;
    }
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const v = parsed.searchParams.get('v');
      if (v && YT_ID_REGEX.test(v)) return v;
      const parts = parsed.pathname.split('/').filter(Boolean);
      const idx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live' || p === 'v');
      if (idx >= 0 && parts[idx + 1] && YT_ID_REGEX.test(parts[idx + 1])) return parts[idx + 1];
    }
  } catch {
    const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    if (match?.[1]) return match[1];
  }
  return null;
}

export const musicRouter = Router();

musicRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const db = getDb();
    const category = String(req.query.category || '').trim();
    const source = String(req.query.source || '').trim();
    const search = String(req.query.search || '').trim().toLowerCase();

    let rows = await db
      .select()
      .from(musicTracks)
      .where(eq(musicTracks.isActive, true))
      .orderBy(asc(musicTracks.source), desc(musicTracks.createdAt));

    if (category && category !== 'All') {
      rows = rows.filter((t) => t.category.toLowerCase() === category.toLowerCase());
    }
    if (source === 'library' || source === 'upload') {
      rows = rows.filter((t) => t.source === source);
    }
    if (search) {
      rows = rows.filter((t) =>
        `${t.title} ${t.artist} ${t.category}`.toLowerCase().includes(search)
      );
    }

    return sendSuccess(res, rows, 200, { total: rows.length });
  })
);

musicRouter.post(
  '/upload',
  requireOwner,
  verifyCsrf,
  uploadAudio.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw Errors.badRequest('No audio file provided. Use form field "file".');
    }

    const title = String(req.body.title || req.file.originalname.replace(/\.[^/.]+$/, '')).trim().slice(0, 160);
    const artist = String(req.body.artist || 'Personal Upload').trim().slice(0, 120);
    const category = String(req.body.category || 'Romantic').trim().slice(0, 60);
    const durationRaw = Number(req.body.durationSeconds || 0);
    const durationSeconds = Number.isFinite(durationRaw) && durationRaw >= 0 ? Math.round(durationRaw) : 0;

    const uploaded = await uploadFile({
      buffer: req.file.buffer,
      originalFilename: req.file.originalname,
      mimeType: req.file.mimetype === 'audio/mp3' ? 'audio/mpeg' : req.file.mimetype,
      folder: 'audio',
    });

    const db = getDb();
    const [created] = await db
      .insert(musicTracks)
      .values({
        title: title || 'Untitled Track',
        artist,
        category,
        source: 'upload',
        audioUrl: uploaded.url,
        storageKey: uploaded.storageKey,
        storageProvider: uploaded.storageProvider,
        durationSeconds,
        fileSizeBytes: req.file.size,
        mimeType: req.file.mimetype,
        license: 'Owner Personal Upload',
        attribution: 'Uploaded by studio owner.',
        isActive: true,
      })
      .returning();

    return sendSuccess(res, created, 201);
  })
);

musicRouter.post(
  '/youtube',
  requireOwner,
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const body = youtubeTrackSchema.parse(req.body);
    const videoId = extractYoutubeVideoId(body.youtubeUrl);
    if (!videoId) {
      throw Errors.badRequest('Invalid YouTube URL. Provide a valid youtube.com or youtu.be link.');
    }

    const db = getDb();
    const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
    const [created] = await db
      .insert(musicTracks)
      .values({
        title: (body.title || 'Custom YouTube Wedding Song').trim().slice(0, 160),
        artist: (body.artist || 'YouTube Audio').trim().slice(0, 120),
        category: (body.category || 'Wedding').trim().slice(0, 60),
        source: 'upload',
        audioUrl: watchUrl,
        storageKey: videoId,
        storageProvider: 'youtube',
        durationSeconds: 0,
        mimeType: 'video/youtube',
        license: 'YouTube Official Embed',
        attribution: 'Streamed via YouTube Embed Player',
        isActive: true,
      })
      .returning();

    return sendSuccess(res, created, 201);
  })
);

musicRouter.patch(
  '/:id',
  requireOwner,
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid track ID');
    }
    const body = patchTrackSchema.parse(req.body);
    const db = getDb();
    const rows = await db.select().from(musicTracks).where(eq(musicTracks.id, id)).limit(1);
    const existing = rows[0];
    if (!existing) throw Errors.notFound('Music track not found');
    if (existing.source === 'library') {
      throw Errors.forbidden('Built-in library tracks cannot be modified.');
    }

    const [updated] = await db
      .update(musicTracks)
      .set({
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.artist !== undefined ? { artist: body.artist } : {}),
        ...(body.category !== undefined ? { category: body.category } : {}),
        ...(body.durationSeconds !== undefined ? { durationSeconds: body.durationSeconds } : {}),
        updatedAt: new Date(),
      })
      .where(eq(musicTracks.id, id))
      .returning();

    return sendSuccess(res, updated);
  })
);

musicRouter.delete(
  '/:id',
  requireOwner,
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid track ID');
    }
    const db = getDb();
    const rows = await db.select().from(musicTracks).where(eq(musicTracks.id, id)).limit(1);
    const existing = rows[0];
    if (!existing) throw Errors.notFound('Music track not found');
    if (existing.source === 'library') {
      throw Errors.forbidden('Built-in library tracks cannot be deleted.');
    }

    await db.delete(musicTracks).where(eq(musicTracks.id, id));
    if (existing.storageProvider !== 'youtube') {
      await deleteStoredFile(existing.storageKey, existing.storageProvider, 'audio');
    }

    return sendSuccess(res, { deleted: true, id });
  })
);
