import { Router } from 'express';
import multer from 'multer';
import { z } from 'zod';
import { asc, desc, eq, and } from 'drizzle-orm';
import { getDb } from '../../database/index.js';
import { invitations, invitationMedia } from '../../database/schema/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { Errors } from '../../utils/errors.js';
import { sendSuccess } from '../../utils/response.js';
import { isValidUuid } from '../../utils/slug.js';
import { requireOwner } from '../../middleware/auth.middleware.js';
import { verifyCsrf } from '../../middleware/csrf.middleware.js';
import { deleteStoredFile, uploadFile } from '../../services/storage.service.js';

const ALLOWED_IMAGE_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/avif',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_IMAGE_MIME.has(file.mimetype)) {
      return cb(Errors.badRequest('Only JPEG, PNG, WebP, or AVIF images are allowed.'));
    }
    cb(null, true);
  },
});

const patchMediaSchema = z.object({
  role: z.enum(['cover', 'gallery', 'decorative']).optional(),
  focalPoint: z
    .object({
      x: z.number().min(0).max(100),
      y: z.number().min(0).max(100),
      zoom: z.number().min(1).max(2.5),
    })
    .optional(),
  captionEn: z.string().max(300).nullable().optional(),
  captionBn: z.string().max(300).nullable().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const mediaRouter = Router();

mediaRouter.use(requireOwner);

mediaRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const db = getDb();
    const invitationId = String(req.query.invitationId || '').trim();
    const role = String(req.query.role || '').trim();

    if (invitationId && !isValidUuid(invitationId)) {
      throw Errors.badRequest('Invalid invitationId');
    }

    const conditions = [];
    if (invitationId) conditions.push(eq(invitationMedia.invitationId, invitationId));
    if (role && ['cover', 'gallery', 'decorative'].includes(role)) {
      conditions.push(eq(invitationMedia.role, role as 'cover' | 'gallery' | 'decorative'));
    }

    const rows =
      conditions.length > 0
        ? await db
            .select()
            .from(invitationMedia)
            .where(and(...conditions))
            .orderBy(asc(invitationMedia.sortOrder), desc(invitationMedia.createdAt))
        : await db
            .select()
            .from(invitationMedia)
            .orderBy(desc(invitationMedia.createdAt));

    return sendSuccess(res, rows, 200, { total: rows.length });
  })
);

mediaRouter.post(
  '/upload',
  verifyCsrf,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw Errors.badRequest('No image file provided. Use form field "file".');
    }

    const invitationIdRaw = String(req.body.invitationId || '').trim();
    const roleRaw = String(req.body.role || 'gallery').trim();
    const role = (['cover', 'gallery', 'decorative'].includes(roleRaw)
      ? roleRaw
      : 'gallery') as 'cover' | 'gallery' | 'decorative';

    if (invitationIdRaw && !isValidUuid(invitationIdRaw)) {
      throw Errors.badRequest('Invalid invitationId');
    }

    const db = getDb();
    if (invitationIdRaw) {
      const invRows = await db
        .select({ id: invitations.id })
        .from(invitations)
        .where(eq(invitations.id, invitationIdRaw))
        .limit(1);
      if (!invRows[0]) {
        throw Errors.notFound('Target invitation not found');
      }
    }

    const uploaded = await uploadFile({
      buffer: req.file.buffer,
      originalFilename: req.file.originalname,
      mimeType: req.file.mimetype,
      folder: 'images',
    });

    const [created] = await db
      .insert(invitationMedia)
      .values({
        invitationId: invitationIdRaw || null,
        role,
        url: uploaded.url,
        storageKey: uploaded.storageKey,
        storageProvider: uploaded.storageProvider,
        originalFilename: req.file.originalname.slice(0, 200),
        mimeType: req.file.mimetype,
        sizeBytes: req.file.size,
        focalPoint: { x: 50, y: 50, zoom: 1 },
        captionEn: req.body.captionEn ? String(req.body.captionEn).slice(0, 300) : null,
        captionBn: req.body.captionBn ? String(req.body.captionBn).slice(0, 300) : null,
      })
      .returning();

    if (invitationIdRaw && role === 'cover') {
      await db
        .update(invitations)
        .set({ coverImageUrl: created.url, updatedAt: new Date() })
        .where(eq(invitations.id, invitationIdRaw));
    }

    return sendSuccess(res, created, 201);
  })
);

mediaRouter.patch(
  '/:id',
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid media ID');
    }
    const body = patchMediaSchema.parse(req.body);
    const db = getDb();

    const rows = await db
      .select()
      .from(invitationMedia)
      .where(eq(invitationMedia.id, id))
      .limit(1);
    const existing = rows[0];
    if (!existing) throw Errors.notFound('Media record not found');

    const [updated] = await db
      .update(invitationMedia)
      .set({
        ...(body.role !== undefined ? { role: body.role } : {}),
        ...(body.focalPoint !== undefined ? { focalPoint: body.focalPoint } : {}),
        ...(body.captionEn !== undefined ? { captionEn: body.captionEn } : {}),
        ...(body.captionBn !== undefined ? { captionBn: body.captionBn } : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: body.sortOrder } : {}),
      })
      .where(eq(invitationMedia.id, id))
      .returning();

    if (body.role === 'cover' && existing.invitationId) {
      await db
        .update(invitations)
        .set({ coverImageUrl: updated.url, updatedAt: new Date() })
        .where(eq(invitations.id, existing.invitationId));
    }

    return sendSuccess(res, updated);
  })
);

mediaRouter.delete(
  '/:id',
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid media ID');
    }
    const db = getDb();

    const rows = await db
      .select()
      .from(invitationMedia)
      .where(eq(invitationMedia.id, id))
      .limit(1);
    const existing = rows[0];
    if (!existing) throw Errors.notFound('Media record not found');

    await db.delete(invitationMedia).where(eq(invitationMedia.id, id));

    if (existing.invitationId && existing.role === 'cover') {
      const invRows = await db
        .select({ coverImageUrl: invitations.coverImageUrl })
        .from(invitations)
        .where(eq(invitations.id, existing.invitationId))
        .limit(1);
      if (invRows[0]?.coverImageUrl === existing.url) {
        await db
          .update(invitations)
          .set({ coverImageUrl: null, updatedAt: new Date() })
          .where(eq(invitations.id, existing.invitationId));
      }
    }

    const other = await db
      .select({ id: invitationMedia.id })
      .from(invitationMedia)
      .where(eq(invitationMedia.storageKey, existing.storageKey))
      .limit(1);
    if (!other[0]) {
      await deleteStoredFile(existing.storageKey, existing.storageProvider, 'images');
    }

    return sendSuccess(res, { deleted: true, id });
  })
);
