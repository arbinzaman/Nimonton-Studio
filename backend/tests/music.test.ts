import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { seedMusic } from '../src/database/seeds/seedMusic.js';
import { createTestDatabase, TEST_OWNER } from './testDb.js';
import type { Database } from '../src/database/index.js';

describe('Music Studio API (Phase 05)', () => {
  let testDb: Awaited<ReturnType<typeof createTestDatabase>>;
  const app = createApp();
  let sessionCookie = '';
  let csrfToken = '';
  let libraryTrackId = '';
  let uploadedTrackId = '';

  beforeAll(async () => {
    testDb = await createTestDatabase();
    await seedMusic(testDb.db as unknown as Database);

    const loginRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: TEST_OWNER.email, password: TEST_OWNER.password });
    sessionCookie = loginRes.headers['set-cookie'][0].split(';')[0];
    csrfToken = loginRes.body.data.csrfToken;
  });

  afterAll(async () => {
    await testDb.close();
  });

  it('lists 16 seeded built-in tracks (8 ambient + 8 YouTube wedding tracks)', async () => {
    const res = await request(app).get('/api/v1/music?source=library');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBe(16);
    libraryTrackId = res.body.data[0].id;

    const bengali = await request(app).get('/api/v1/music?category=Bengali%20Traditional');
    expect(bengali.status).toBe(200);
    expect(bengali.body.data.length).toBe(3);
  });

  it('adds and deletes a custom YouTube wedding track', async () => {
    const ytRes = await request(app)
      .post('/api/v1/music/youtube')
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .send({
        youtubeUrl: 'https://www.youtube.com/watch?v=OzEL4CwbPew',
        title: 'Custom Shehnai Entry',
        category: 'Wedding',
      });
    expect(ytRes.status).toBe(201);
    expect(ytRes.body.data.storageProvider).toBe('youtube');

    const badRes = await request(app)
      .post('/api/v1/music/youtube')
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .send({ youtubeUrl: 'https://example.com/not-youtube' });
    expect(badRes.status).toBe(400);

    const delRes = await request(app)
      .delete(`/api/v1/music/${ytRes.body.data.id}`)
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken);
    expect(delRes.status).toBe(200);
  });

  it('prevents deleting built-in library tracks', async () => {
    const res = await request(app)
      .delete(`/api/v1/music/${libraryTrackId}`)
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken);
    expect(res.status).toBe(403);
  });

  it('rejects non-audio uploads', async () => {
    const res = await request(app)
      .post('/api/v1/music/upload')
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .attach('file', Buffer.from('plain text'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });
    expect(res.status).toBe(400);
  });

  it('uploads an MP3 track, attaches it to an invitation, and deletes cleanly', async () => {
    // Minimal synthetic MP3 header bytes for upload validation test
    const fakeMp3 = Buffer.concat([Buffer.from('ID3\x03\x00\x00\x00\x00\x00\x00'), Buffer.alloc(128)]);

    const uploadRes = await request(app)
      .post('/api/v1/music/upload')
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .field('title', 'Our First Dance')
      .field('artist', 'Personal Memory')
      .field('category', 'Romantic')
      .field('durationSeconds', '185')
      .attach('file', fakeMp3, {
        filename: 'first-dance.mp3',
        contentType: 'audio/mpeg',
      });

    expect(uploadRes.status).toBe(201);
    uploadedTrackId = uploadRes.body.data.id;
    expect(uploadRes.body.data.source).toBe('upload');

    const invRes = await request(app)
      .post('/api/v1/invitations')
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .send({ title: 'Music Test Invite' });
    const invId = invRes.body.data.id;

    const attachRes = await request(app)
      .patch(`/api/v1/invitations/${invId}`)
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .send({
        musicTrackId: uploadedTrackId,
        musicSettings: { enabled: true, volume: 0.8, autoplay: true, showPlayer: true },
      });
    expect(attachRes.status).toBe(200);
    expect(attachRes.body.data.musicTrack?.id).toBe(uploadedTrackId);

    const delRes = await request(app)
      .delete(`/api/v1/music/${uploadedTrackId}`)
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken);
    expect(delRes.status).toBe(200);

    const invAfter = await request(app)
      .get(`/api/v1/invitations/${invId}`)
      .set('Cookie', [sessionCookie]);
    expect(invAfter.body.data.musicTrackId).toBeNull();
  });
});
