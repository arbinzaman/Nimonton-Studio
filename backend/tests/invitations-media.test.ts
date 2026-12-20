import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTestDatabase, TEST_OWNER } from './testDb.js';

describe('Invitation Editor & Media Upload API (Phase 04)', () => {
  let testDb: Awaited<ReturnType<typeof createTestDatabase>>;
  const app = createApp();
  let sessionCookie = '';
  let csrfToken = '';
  let invitationId = '';
  let mediaId = '';

  beforeAll(async () => {
    testDb = await createTestDatabase();
    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: TEST_OWNER.email, password: TEST_OWNER.password });
    sessionCookie = loginRes.headers['set-cookie'][0].split(';')[0];
    csrfToken = loginRes.body.data.csrfToken;
  });

  afterAll(async () => {
    await testDb.close();
  });

  it('creates a blank draft and persists bilingual edits with version increment', async () => {
    const createRes = await request(app)
      .post('/api/v1/invitations')
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .send({ title: 'Editor Bilingual Draft', languageMode: 'bilingual' });

    expect(createRes.status).toBe(201);
    invitationId = createRes.body.data.id;
    expect(createRes.body.data.version).toBe(1);

    const content = structuredClone(createRes.body.data.content);
    content.en.coupleNames = 'Rayan & Sophia';
    content.bn.coupleNames = 'রায়ান ও সোফিয়া';

    const patchRes = await request(app)
      .patch(`/api/v1/invitations/${invitationId}`)
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .send({ content, eventDate: '2027-01-15' });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.version).toBe(2);
    expect(patchRes.body.data.content.bn.coupleNames).toBe('রায়ান ও সোফিয়া');
    expect(patchRes.body.data.eventDate).toBe('2027-01-15');
  });

  it('rejects non-image uploads', async () => {
    const res = await request(app)
      .post('/api/v1/media/upload')
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .field('invitationId', invitationId)
      .field('role', 'cover')
      .attach('file', Buffer.from('not an image'), {
        filename: 'malware.exe',
        contentType: 'application/octet-stream',
      });
    expect(res.status).toBe(400);
  });

  it('uploads a cover image, links it to invitation, updates focal point, and deletes cleanly', async () => {
    // 1x1 transparent PNG
    const pngBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      'base64'
    );

    const uploadRes = await request(app)
      .post('/api/v1/media/upload')
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .field('invitationId', invitationId)
      .field('role', 'cover')
      .attach('file', pngBuffer, {
        filename: 'cover.png',
        contentType: 'image/png',
      });

    expect(uploadRes.status).toBe(201);
    mediaId = uploadRes.body.data.id;

    const invCheck = await request(app)
      .get(`/api/v1/invitations/${invitationId}`)
      .set('Cookie', [sessionCookie]);
    expect(invCheck.body.data.coverImageUrl).toBe(uploadRes.body.data.url);

    const patchMedia = await request(app)
      .patch(`/api/v1/media/${mediaId}`)
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .send({ focalPoint: { x: 40, y: 30, zoom: 1.2 }, captionEn: 'Cover portrait' });
    expect(patchMedia.status).toBe(200);
    expect(patchMedia.body.data.focalPoint.x).toBe(40);

    const delRes = await request(app)
      .delete(`/api/v1/media/${mediaId}`)
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken);
    expect(delRes.status).toBe(200);

    const invAfter = await request(app)
      .get(`/api/v1/invitations/${invitationId}`)
      .set('Cookie', [sessionCookie]);
    expect(invAfter.body.data.coverImageUrl).toBeNull();
  });
});
