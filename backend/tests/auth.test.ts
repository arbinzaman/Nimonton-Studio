import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { createTestDatabase, TEST_OWNER } from './testDb.js';

describe('Authentication & Settings API (Phase 02)', () => {
  let testDb: Awaited<ReturnType<typeof createTestDatabase>>;
  const app = createApp();
  let sessionCookie = '';
  let csrfToken = '';

  beforeAll(async () => {
    testDb = await createTestDatabase();
  });

  afterAll(async () => {
    await testDb.close();
  });

  it('reports health with connected PostgreSQL database', async () => {
    const res = await request(app).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.database).toBe('connected');
  });

  it('registers a SaaS user, enforces ৳600 payment gate, and allows admin approval', async () => {
    // 1. Register new SaaS user
    const reg = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Tanvir Guest',
        email: 'tanvir@example.com',
        phone: '01700000001',
        password: 'UserPassword#123',
      });
    expect(reg.status).toBe(201);
    expect(reg.body.data.owner.role).toBe('user');
    const userCookie = (Array.isArray(reg.headers['set-cookie']) ? reg.headers['set-cookie'][0] : reg.headers['set-cookie']).split(';')[0];
    const userCsrf = reg.body.data.csrfToken;

    // 2. Duplicate registration returns 409
    const dup = await request(app)
      .post('/api/v1/auth/register')
      .send({
        name: 'Tanvir Duplicate',
        email: 'tanvir@example.com',
        password: 'UserPassword#123',
      });
    expect(dup.status).toBe(409);

    // 3. Regular user cannot hit admin payments endpoint
    const denied = await request(app)
      .get('/api/v1/admin/payments')
      .set('Cookie', [userCookie]);
    expect(denied.status).toBe(403);

    // 4. Regular user creates an invitation draft -> unpaid, ৳600
    const created = await request(app)
      .post('/api/v1/invitations')
      .set('Cookie', [userCookie])
      .set('X-CSRF-Token', userCsrf)
      .send({ title: 'Tanvir Wedding Card' });
    expect(created.status).toBe(201);
    expect(created.body.data.paymentStatus).toBe('unpaid');
    expect(created.body.data.paymentAmountBdt).toBe(600);
    expect(created.body.data.design.cultureTheme).toBe('muslim');
    const cardId = created.body.data.id;

    // 5. Publishing before payment returns 402
    const blockedPub = await request(app)
      .post(`/api/v1/invitations/${cardId}/publish`)
      .set('Cookie', [userCookie])
      .set('X-CSRF-Token', userCsrf);
    expect(blockedPub.status).toBe(402);

    // 6. User submits WhatsApp payment reference -> pending_verification
    const payReq = await request(app)
      .post(`/api/v1/invitations/${cardId}/payment-request`)
      .set('Cookie', [userCookie])
      .set('X-CSRF-Token', userCsrf)
      .send({ paymentRef: 'BKASH-TRX9988', senderPhone: '01700000001' });
    expect(payReq.status).toBe(200);
    expect(payReq.body.data.paymentStatus).toBe('pending_verification');

    // 7. Admin logs in and approves payment
    const adminLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: TEST_OWNER.email, password: TEST_OWNER.password });
    const adminCookie = (Array.isArray(adminLogin.headers['set-cookie']) ? adminLogin.headers['set-cookie'][0] : adminLogin.headers['set-cookie']).split(';')[0];
    const adminCsrf = adminLogin.body.data.csrfToken;

    const listRes = await request(app)
      .get('/api/v1/admin/payments')
      .set('Cookie', [adminCookie]);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.some((row: { id: string }) => row.id === cardId)).toBe(true);

    const approve = await request(app)
      .post(`/api/v1/admin/invitations/${cardId}/approve-payment`)
      .set('Cookie', [adminCookie])
      .set('X-CSRF-Token', adminCsrf);
    expect(approve.status).toBe(200);
    expect(approve.body.data.paymentStatus).toBe('paid');

    // 8. User can now publish the paid card
    const pub = await request(app)
      .post(`/api/v1/invitations/${cardId}/publish`)
      .set('Cookie', [userCookie])
      .set('X-CSRF-Token', userCsrf);
    expect(pub.status).toBe(200);
    expect(pub.body.data.status).toBe('published');
  });

  it('rejects unauthenticated access to /auth/me and /settings', async () => {
    const me = await request(app).get('/api/v1/auth/me');
    expect(me.status).toBe(401);

    const settings = await request(app).get('/api/v1/settings');
    expect(settings.status).toBe(401);
  });

  it('rejects invalid owner credentials', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: TEST_OWNER.email, password: 'WrongPassword!' });
    expect(res.status).toBe(401);
  });

  it('logs in owner, sets HttpOnly cookie, and returns CSRF token', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: TEST_OWNER.email, password: TEST_OWNER.password });

    expect(res.status).toBe(200);
    expect(res.body.data.owner.email).toBe(TEST_OWNER.email);
    expect(res.body.data.csrfToken).toBeTruthy();

    const setCookieHeader = res.headers['set-cookie'];
    expect(setCookieHeader).toBeDefined();
    const rawCookie = Array.isArray(setCookieHeader) ? setCookieHeader[0] : setCookieHeader;
    expect(rawCookie).toContain('nimonton_session=');
    expect(rawCookie).toContain('HttpOnly');

    sessionCookie = rawCookie.split(';')[0];
    csrfToken = res.body.data.csrfToken;
  });

  it('verifies active session via /auth/me', async () => {
    const res = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', [sessionCookie]);
    expect(res.status).toBe(200);
    expect(res.body.data.owner.email).toBe(TEST_OWNER.email);
  });

  it('enforces CSRF protection on mutating owner requests', async () => {
    const res = await request(app)
      .patch('/api/v1/settings')
      .set('Cookie', [sessionCookie])
      .send({ studioName: 'Bypassed Studio' });
    expect(res.status).toBe(403);
  });

  it('updates app settings with valid cookie and CSRF token', async () => {
    const res = await request(app)
      .patch('/api/v1/settings')
      .set('Cookie', [sessionCookie])
      .set('X-CSRF-Token', csrfToken)
      .send({ studioName: 'Arbin Nimonton Atelier', defaultLanguage: 'bn' });
    expect(res.status).toBe(200);
    expect(res.body.data.studioName).toBe('Arbin Nimonton Atelier');
    expect(res.body.data.defaultLanguage).toBe('bn');
  });

  it('logs out owner and revokes session immediately', async () => {
    const logoutRes = await request(app)
      .post('/api/v1/auth/logout')
      .set('Cookie', [sessionCookie]);
    expect(logoutRes.status).toBe(200);

    const meAfter = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', [sessionCookie]);
    expect(meAfter.status).toBe(401);
  });
});
