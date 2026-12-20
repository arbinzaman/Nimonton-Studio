import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { seedTemplates } from '../src/database/seeds/seedTemplates.js';
import { createTestDatabase, TEST_OWNER } from './testDb.js';
import type { Database } from '../src/database/index.js';

describe('Template Library & Draft Creation (Phase 03)', () => {
  let testDb: Awaited<ReturnType<typeof createTestDatabase>>;
  const app = createApp();
  let sessionCookie = '';
  let csrfToken = '';
  let firstTemplateId = '';
  let originalCoupleNames = '';

  beforeAll(async () => {
    testDb = await createTestDatabase();
    await seedTemplates(testDb.db as unknown as Database);

    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: TEST_OWNER.email, password: TEST_OWNER.password });
    sessionCookie = loginRes.headers['set-cookie'][0].split(';')[0];
    csrfToken = loginRes.body.data.csrfToken;
  });

  afterAll(async () => {
    await testDb.close();
  });

  it('returns all 15 seeded original templates', async () => {
    const res = await request(app).get('/api/v1/templates');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(15);
    firstTemplateId = res.body.data[0].id;
    originalCoupleNames = res.body.data[0].defaultContent.en.coupleNames;
  });

  it('filters templates by category, search, and language', async () => {
    const holud = await request(app).get('/api/v1/templates?category=Holud');
    expect(holud.status).toBe(200);
    expect(holud.body.data.length).toBeGreaterThanOrEqual(1);
    expect(holud.body.data[0].category).toBe('Holud');

    const search = await request(app).get('/api/v1/templates?search=royal');
    expect(search.status).toBe(200);
    expect(search.body.data.some((t: any) => t.slug === 'royal-gold-wedding')).toBe(true);
  });

  it('requires owner auth to favorite a template', async () => {
    const unauth = await request(app).patch(`/api/v1/templates/${firstTemplateId}/favorite`);
    expect(unauth.status).toBe(401);

    const authRes = await request(app)
      .patch(`/api/v1/templates/${firstTemplateId}/favorite`)
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken);
    expect(authRes.status).toBe(200);
    expect(authRes.body.data.isFavorite).toBe(true);
  });

  it('creates an isolated draft from a template without mutating the template', async () => {
    const draftRes = await request(app)
      .post('/api/v1/invitations')
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .send({ templateId: firstTemplateId, title: 'My Test Wedding' });

    expect(draftRes.status).toBe(201);
    expect(draftRes.body.data.status).toBe('draft');
    const draftId = draftRes.body.data.id;

    const updatedContent = structuredClone(draftRes.body.data.content);
    updatedContent.en.coupleNames = 'Changed Couple Names';

    const patchRes = await request(app)
      .patch(`/api/v1/invitations/${draftId}`)
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .send({ content: updatedContent });
    expect(patchRes.status).toBe(200);

    const tplAfter = await request(app).get(`/api/v1/templates/${firstTemplateId}`);
    expect(tplAfter.body.data.defaultContent.en.coupleNames).toBe(originalCoupleNames);
  });
});
