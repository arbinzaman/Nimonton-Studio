import 'dotenv/config';
import { getDb, type Database } from '../index.js';
import { templates } from '../schema/index.js';
import { TEMPLATE_SEEDS } from './templatesData.js';

export async function seedTemplates(dbOverride?: Database) {
  const db = dbOverride ?? getDb();
  for (const item of TEMPLATE_SEEDS) {
    await db
      .insert(templates)
      .values({
        slug: item.slug,
        name: item.name,
        nameBn: item.nameBn,
        category: item.category,
        tags: item.tags,
        description: item.description,
        descriptionBn: item.descriptionBn,
        supportedLanguages: item.supportedLanguages,
        isFeatured: item.isFeatured,
        thumbnailStyle: item.thumbnailStyle,
        defaultContent: item.defaultContent,
        defaultDesign: item.defaultDesign,
        sortOrder: item.sortOrder,
      })
      .onConflictDoUpdate({
        target: templates.slug,
        set: {
          name: item.name,
          nameBn: item.nameBn,
          category: item.category,
          tags: item.tags,
          description: item.description,
          descriptionBn: item.descriptionBn,
          supportedLanguages: item.supportedLanguages,
          isFeatured: item.isFeatured,
          thumbnailStyle: item.thumbnailStyle,
          defaultContent: item.defaultContent,
          defaultDesign: item.defaultDesign,
          sortOrder: item.sortOrder,
          updatedAt: new Date(),
        },
      });
  }
  return TEMPLATE_SEEDS.length;
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('seedTemplates.ts')) {
  seedTemplates()
    .then((count) => {
      console.log(`Seeded ${count} original invitation templates successfully.`);
      process.exit(0);
    })
    .catch((err) => {
      console.error('seed:templates failed:', err);
      process.exit(1);
    });
}
