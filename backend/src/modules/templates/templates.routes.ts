import { Router } from 'express';
import { asc, eq } from 'drizzle-orm';
import { getDb } from '../../database/index.js';
import { templates } from '../../database/schema/index.js';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { Errors } from '../../utils/errors.js';
import { sendSuccess } from '../../utils/response.js';
import { isValidUuid } from '../../utils/slug.js';
import { requireOwner } from '../../middleware/auth.middleware.js';
import { verifyCsrf } from '../../middleware/csrf.middleware.js';

export const templatesRouter = Router();

templatesRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const db = getDb();
    const search = String(req.query.search || '').trim().toLowerCase();
    const category = String(req.query.category || '').trim();
    const language = String(req.query.language || '').trim();
    const favorite = req.query.favorite === 'true';

    let rows = await db.select().from(templates).orderBy(asc(templates.sortOrder), asc(templates.name));

    if (category && category !== 'All') {
      rows = rows.filter((t) => t.category.toLowerCase() === category.toLowerCase());
    }
    if (language && language !== 'all') {
      rows = rows.filter((t) =>
        Array.isArray(t.supportedLanguages)
          ? t.supportedLanguages.includes(language as 'bn' | 'en' | 'bilingual')
          : true
      );
    }
    if (favorite) {
      rows = rows.filter((t) => t.isFavorite);
    }
    if (search) {
      rows = rows.filter((t) => {
        const hay = [
          t.name,
          t.nameBn,
          t.category,
          t.description,
          t.descriptionBn,
          ...(t.tags || []),
        ]
          .join(' ')
          .toLowerCase();
        return hay.includes(search);
      });
    }

    return sendSuccess(res, rows, 200, { total: rows.length });
  })
);

templatesRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const db = getDb();
    const rows = await db
      .select()
      .from(templates)
      .where(isValidUuid(id) ? eq(templates.id, id) : eq(templates.slug, id))
      .limit(1);

    if (!rows[0]) {
      throw Errors.notFound('Template not found');
    }
    return sendSuccess(res, rows[0]);
  })
);

templatesRouter.patch(
  '/:id/favorite',
  requireOwner,
  verifyCsrf,
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    if (!isValidUuid(id)) {
      throw Errors.badRequest('Invalid template ID');
    }
    const db = getDb();
    const rows = await db.select().from(templates).where(eq(templates.id, id)).limit(1);
    const tpl = rows[0];
    if (!tpl) {
      throw Errors.notFound('Template not found');
    }

    const [updated] = await db
      .update(templates)
      .set({ isFavorite: !tpl.isFavorite, updatedAt: new Date() })
      .where(eq(templates.id, tpl.id))
      .returning();

    return sendSuccess(res, updated);
  })
);
