import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTestDatabase, TEST_OWNER } from './testDb.js';

describe('Publishing, Public Page, RSVP & Analytics (Phases 06 & 07)', () => {
  let testDb: Awaited<ReturnType<typeof createTestDatabase>>;
  const app = createApp();
  let sessionCookie = '';
  let csrfToken = '';
  let invitationId = '';
  let slug = '';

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

  it('keeps draft invitations private (404 on public endpoint)', async () => {
    const createRes = await request(app)
      .post('/api/v1/invitations')
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .send({ title: 'Arbin & Sumaiya Wedding' });

    invitationId = createRes.body.data.id;
    slug = createRes.body.data.slug;

    const pubCheck = await request(app).get(`/api/v1/public/${slug}`);
    expect(pubCheck.status).toBe(404);

    const rsvpDraft = await request(app)
      .post(`/api/v1/public/${slug}/rsvp`)
      .send({ guestName: 'Early Guest', attendance: 'attending', guestCount: 2 });
    expect(rsvpDraft.status).toBe(404);
  });

  it('publishes invitation, enables public viewing, and tracks views', async () => {
    const pubRes = await request(app)
      .post(`/api/v1/invitations/${invitationId}/publish`)
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken);
    expect(pubRes.status).toBe(200);
    expect(pubRes.body.data.status).toBe('published');

    const getPub = await request(app).get(`/api/v1/public/${slug}`);
    expect(getPub.status).toBe(200);
    expect(getPub.body.data.slug).toBe(slug);

    const view1 = await request(app)
      .post(`/api/v1/public/${slug}/view`)
      .set('User-Agent', 'Mozilla/5.0 iPhone Mobile');
    expect(view1.status).toBe(201);

    const view2 = await request(app)
      .post(`/api/v1/public/${slug}/view`)
      .set('User-Agent', 'Mozilla/5.0 Windows Desktop');
    expect(view2.status).toBe(201);
  });

  it('blocks honeypot spam & duplicate RSVPs, stores valid RSVPs', async () => {
    const spam = await request(app)
      .post(`/api/v1/public/${slug}/rsvp`)
      .send({
        guestName: 'Bot User',
        attendance: 'attending',
        guestCount: 10,
        website: 'http://spam.example.com',
      });
    expect(spam.status).toBe(400);

    const valid1 = await request(app)
      .post(`/api/v1/public/${slug}/rsvp`)
      .send({
        guestName: 'Tanvir Ahmed',
        phone: '+8801711111111',
        attendance: 'attending',
        guestCount: 3,
        message: 'Congratulations! See you there.',
      });
    expect(valid1.status).toBe(201);

    const dupe = await request(app)
      .post(`/api/v1/public/${slug}/rsvp`)
      .send({
        guestName: 'Tanvir Ahmed',
        attendance: 'attending',
        guestCount: 3,
      });
    expect(dupe.status).toBe(409);

    const valid2 = await request(app)
      .post(`/api/v1/public/${slug}/rsvp`)
      .send({
        guestName: 'Sadia Islam',
        attendance: 'maybe',
        guestCount: 2,
      });
    expect(valid2.status).toBe(201);

    const valid3 = await request(app)
      .post(`/api/v1/public/${slug}/rsvp`)
      .send({
        guestName: '=FORMULA_NAME',
        attendance: 'not_attending',
        guestCount: 4,
      });
    expect(valid3.status).toBe(201);
    expect(valid3.body.data.guestCount).toBe(0);
  });

  it('returns accurate real SQL analytics and formula-safe CSV export', async () => {
    const unauthAnalytics = await request(app).get('/api/v1/analytics/overview');
    expect(unauthAnalytics.status).toBe(401);

    const overview = await request(app)
      .get('/api/v1/analytics/overview')
      .set('Cookie', [sessionCookie]);
    expect(overview.status).toBe(200);
    expect(overview.body.data.totalInvitations).toBe(1);
    expect(overview.body.data.publishedInvitations).toBe(1);
    expect(overview.body.data.totalViews).toBe(2);
    expect(overview.body.data.totalRsvps).toBe(3);
    expect(overview.body.data.attending).toBe(1);
    expect(overview.body.data.attendingHeadcount).toBe(3);
    expect(overview.body.data.maybe).toBe(1);
    expect(overview.body.data.notAttending).toBe(1);

    const csvRes = await request(app)
      .get(`/api/v1/invitations/${invitationId}/rsvps/export`)
      .set('Cookie', [sessionCookie]);
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.text).toContain('Tanvir Ahmed');
    // Formula injection neutralized with leading apostrophe
    expect(csvRes.text).toContain("'=FORMULA_NAME");
  });

  it('duplicates invitation as draft and immediately blocks public access on unpublish', async () => {
    const dupRes = await request(app)
      .post(`/api/v1/invitations/${invitationId}/duplicate`)
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken);
    expect(dupRes.status).toBe(201);
    expect(dupRes.body.data.status).toBe('draft');
    expect(dupRes.body.data.slug).not.toBe(slug);

    const unpubRes = await request(app)
      .post(`/api/v1/invitations/${invitationId}/unpublish`)
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken);
    expect(unpubRes.status).toBe(200);

    const afterUnpub = await request(app).get(`/api/v1/public/${slug}`);
    expect(afterUnpub.status).toBe(404);
  });
});
