import { nanoid } from 'nanoid';

export function slugify(input: string): string {
  const cleaned = input
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim()
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);

  return cleaned || 'invitation';
}

export function createUniqueSlug(baseTitle: string, withSuffix = false): string {
  const base = slugify(baseTitle);
  if (!withSuffix) return base;
  return `${base}-${nanoid(6).toLowerCase().replace(/[^a-z0-9]/g, 'x')}`;
}

export function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
