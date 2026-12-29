import {
  DEMO_INVITATIONS,
  DEMO_MEDIA,
  DEMO_MUSIC,
  DEMO_OWNER,
  DEMO_RSVPS,
  DEMO_SETTINGS,
  DEMO_TEMPLATES,
} from './demoSeed';
import {
  createCustomYoutubeTrack,
} from './youtubeMusic';
import type {
  AnalyticsOverview,
  AppSettings,
  AttendanceStatus,
  Invitation,
  InvitationAnalytics,
  LanguageMode,
  MediaItem,
  MusicTrack,
  OwnerProfile,
  RsvpResponse,
  TemplateItem,
} from '@/types';

const STORAGE_KEY = 'nimonton_portfolio_demo_v2';

interface DemoDatabase {
  loggedOut: boolean;
  owner: OwnerProfile;
  templates: TemplateItem[];
  invitations: Invitation[];
  rsvps: RsvpResponse[];
  media: MediaItem[];
  music: MusicTrack[];
  settings: AppSettings;
}

function deepClone<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}

function buildInitialDb(): DemoDatabase {
  return {
    loggedOut: false,
    owner: deepClone(DEMO_OWNER),
    templates: deepClone(DEMO_TEMPLATES),
    invitations: deepClone(DEMO_INVITATIONS),
    rsvps: deepClone(DEMO_RSVPS),
    media: deepClone(DEMO_MEDIA),
    music: deepClone(DEMO_MUSIC),
    settings: deepClone(DEMO_SETTINGS),
  };
}

function readDb(): DemoDatabase {
  if (typeof window === 'undefined') {
    return buildInitialDb();
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialDb();
    const parsed = JSON.parse(raw) as Partial<DemoDatabase>;
    if (!parsed || !Array.isArray(parsed.invitations) || !Array.isArray(parsed.templates)) {
      return buildInitialDb();
    }
    return {
      loggedOut: Boolean(parsed.loggedOut),
      owner: parsed.owner || deepClone(DEMO_OWNER),
      templates: parsed.templates,
      invitations: parsed.invitations,
      rsvps: Array.isArray(parsed.rsvps) ? parsed.rsvps : deepClone(DEMO_RSVPS),
      media: Array.isArray(parsed.media) ? parsed.media : deepClone(DEMO_MEDIA),
      music: Array.isArray(parsed.music) ? parsed.music : deepClone(DEMO_MUSIC),
      settings: parsed.settings || deepClone(DEMO_SETTINGS),
    };
  } catch {
    return buildInitialDb();
  }
}

function writeDb(db: DemoDatabase): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore quota errors (e.g. very large uploaded data URLs)
  }
}

export function resetDemoStore(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  window.location.reload();
}

function hydrateInvitation(db: DemoDatabase, inv: Invitation): Invitation {
  const media = db.media.filter((m) => m.invitationId === inv.id);
  const musicTrack = inv.musicTrackId
    ? db.music.find((t) => t.id === inv.musicTrackId) || null
    : null;
  const rsvpCount = db.rsvps.filter((r) => r.invitationId === inv.id).length;
  return {
    ...inv,
    media,
    musicTrack,
    rsvpCount,
    viewCount: inv.viewCount ?? 0,
  };
}

function makeSlug(base: string, existing: Invitation[]): string {
  const clean = base
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40) || 'invitation';
  const taken = new Set(existing.map((i) => i.slug.toLowerCase()));
  if (!taken.has(clean)) return clean;
  let n = 2;
  while (taken.has(`${clean}-${n}`)) n++;
  return `${clean}-${n}`;
}

export function getDemoInvitationBySlugClient(slug: string): Invitation | null {
  const db = readDb();
  const clean = decodeURIComponent(slug).trim().toLowerCase();
  const inv = db.invitations.find(
    (item) => item.slug.toLowerCase() === clean && item.status === 'published'
  );
  if (!inv) return null;
  return hydrateInvitation(db, inv);
}

function csvCell(value: unknown): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export async function handleDemoApiRequest<T>(
  rawPath: string,
  method: string,
  body?: unknown
): Promise<T> {
  const m = method.toUpperCase();
  const [pathname, queryStr = ''] = rawPath.split('?');
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const qs = new URLSearchParams(queryStr);
  const db = readDb();
  const b = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const now = new Date().toISOString();

  // ---- AUTH ----
  if (path === '/auth/me' && m === 'GET') {
    if (db.loggedOut) {
      throw new Error('Signed out in demo mode');
    }
    return { owner: db.owner, csrfToken: 'demo-csrf-token' } as T;
  }

  if (path === '/auth/login' && m === 'POST') {
    db.loggedOut = false;
    db.owner = { ...db.owner, lastLoginAt: now };
    writeDb(db);
    return { owner: db.owner, csrfToken: 'demo-csrf-token' } as T;
  }

  if (path === '/auth/register' && m === 'POST') {
    db.loggedOut = false;
    db.owner = {
      id: 'demo-owner-1',
      name: String(b.name || 'Portfolio Visitor'),
      email: String(b.email || 'demo@nimonton.studio'),
      phone: b.phone ? String(b.phone) : '+8801700000000',
      role: 'admin',
      lastLoginAt: now,
    };
    writeDb(db);
    return { owner: db.owner, csrfToken: 'demo-csrf-token' } as T;
  }

  if (path === '/auth/logout' && m === 'POST') {
    db.loggedOut = true;
    writeDb(db);
    return { ok: true } as T;
  }

  if (path === '/auth/change-password' && m === 'POST') {
    return { csrfToken: 'demo-csrf-token-updated' } as T;
  }

  // ---- HEALTH ----
  if (path === '/health' && m === 'GET') {
    return {
      status: 'ok',
      service: 'nimonton-studio-demo',
      version: '1.0.0-demo',
      environment: 'portfolio-demo',
      timestamp: now,
      uptimeSeconds: 9999,
      database: 'connected',
      storageProvider: 'local-demo',
    } as T;
  }

  // ---- TEMPLATES ----
  if (path === '/templates' && m === 'GET') {
    let list = [...db.templates];
    const cat = qs.get('category');
    const search = (qs.get('search') || '').trim().toLowerCase();
    const lang = qs.get('language');
    const fav = qs.get('favorite');
    if (cat && cat !== 'All') {
      list = list.filter((t) => t.category.toLowerCase() === cat.toLowerCase());
    }
    if (search) {
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(search) ||
          t.nameBn.toLowerCase().includes(search) ||
          t.category.toLowerCase().includes(search) ||
          t.slug.toLowerCase().includes(search)
      );
    }
    if (lang && lang !== 'all') {
      list = list.filter((t) => t.supportedLanguages.includes(lang as LanguageMode));
    }
    if (fav === 'true') {
      list = list.filter((t) => t.isFavorite);
    }
    return list as T;
  }

  const tplFavMatch = path.match(/^\/templates\/([^/]+)\/favorite$/);
  if (tplFavMatch && m === 'PATCH') {
    const id = decodeURIComponent(tplFavMatch[1]);
    const tpl = db.templates.find((t) => t.id === id || t.slug === id);
    if (!tpl) throw new Error('Template not found');
    tpl.isFavorite = !tpl.isFavorite;
    tpl.updatedAt = now;
    writeDb(db);
    return tpl as T;
  }

  const tplMatch = path.match(/^\/templates\/([^/]+)$/);
  if (tplMatch && m === 'GET') {
    const id = decodeURIComponent(tplMatch[1]);
    const tpl = db.templates.find((t) => t.id === id || t.slug === id);
    if (!tpl) throw new Error('Template not found');
    return tpl as T;
  }

  // ---- INVITATIONS ----
  if (path === '/invitations' && m === 'GET') {
    let list = db.invitations.map((inv) => hydrateInvitation(db, inv));
    const status = qs.get('status');
    const search = (qs.get('search') || '').trim().toLowerCase();
    if (status && status !== 'all') {
      list = list.filter((i) => i.status === status);
    }
    if (search) {
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(search) ||
          i.slug.toLowerCase().includes(search) ||
          i.content.en.coupleNames.toLowerCase().includes(search) ||
          i.content.bn.coupleNames.toLowerCase().includes(search)
      );
    }
    return list as T;
  }

  if (path === '/invitations' && m === 'POST') {
    const templateId = b.templateId ? String(b.templateId) : undefined;
    const tpl =
      db.templates.find((t) => t.id === templateId || t.slug === templateId) ||
      db.templates[0];
    const title = String(b.title || tpl.name);
    const id = `demo-inv-${Date.now()}`;
    const slug = makeSlug(title, db.invitations);
    const created: Invitation = {
      id,
      ownerId: db.owner.id,
      templateId: tpl.id,
      slug,
      title,
      status: 'draft',
      paymentStatus: 'paid', // Free in portfolio demo so visitors can test publishing
      paymentAmountBdt: 600,
      languageMode: (b.languageMode as LanguageMode) || 'bilingual',
      eventCategory: tpl.category,
      eventDate: '2026-12-18',
      eventTime: '18:30',
      coverImageUrl: null,
      content: deepClone(tpl.defaultContent),
      design: {
        ...deepClone(tpl.defaultDesign),
        layoutVariant: tpl.slug,
        cultureTheme: 'muslim',
      },
      musicTrackId: db.music[0]?.id || null,
      musicSettings: { enabled: true, volume: 0.65, autoplay: true, showPlayer: true },
      version: 1,
      createdAt: now,
      updatedAt: now,
      viewCount: 0,
      rsvpCount: 0,
      media: [],
      musicTrack: db.music[0] || null,
    };
    db.invitations.unshift(created);
    writeDb(db);
    return created as T;
  }

  const invActionMatch = path.match(/^\/invitations\/([^/]+)\/(publish|unpublish|archive|duplicate|payment-request)$/);
  if (invActionMatch && m === 'POST') {
    const id = decodeURIComponent(invActionMatch[1]);
    const action = invActionMatch[2];
    const idx = db.invitations.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error('Invitation not found');
    const target = db.invitations[idx];

    if (action === 'duplicate') {
      const copy: Invitation = {
        ...deepClone(target),
        id: `demo-inv-${Date.now()}`,
        slug: makeSlug(`${target.slug}-copy`, db.invitations),
        title: `${target.title} (Copy)`,
        status: 'draft',
        viewCount: 0,
        rsvpCount: 0,
        publishedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      db.invitations.unshift(copy);
      writeDb(db);
      return hydrateInvitation(db, copy) as T;
    }

    if (action === 'publish') {
      target.status = 'published';
      target.paymentStatus = 'paid';
      target.publishedAt = now;
    } else if (action === 'unpublish') {
      target.status = 'draft';
    } else if (action === 'archive') {
      target.status = 'archived';
      target.archivedAt = now;
    } else if (action === 'payment-request') {
      target.paymentStatus = 'pending_verification';
      target.paymentRef = String(b.paymentRef || 'DEMO-TRX-001');
      target.paymentNote = String(b.paymentNote || 'Portfolio demo verification');
    }
    target.updatedAt = now;
    writeDb(db);
    return hydrateInvitation(db, target) as T;
  }

  const invRsvpMatch = path.match(/^\/invitations\/([^/]+)\/rsvps$/);
  if (invRsvpMatch && m === 'GET') {
    const id = decodeURIComponent(invRsvpMatch[1]);
    let list = db.rsvps.filter((r) => r.invitationId === id);
    const search = (qs.get('search') || '').trim().toLowerCase();
    const att = qs.get('attendance');
    if (att && att !== 'all') list = list.filter((r) => r.attendance === att);
    if (search) {
      list = list.filter(
        (r) =>
          r.guestName.toLowerCase().includes(search) ||
          (r.phone || '').toLowerCase().includes(search) ||
          (r.message || '').toLowerCase().includes(search)
      );
    }
    return list as T;
  }

  const invMatch = path.match(/^\/invitations\/([^/]+)$/);
  if (invMatch) {
    const id = decodeURIComponent(invMatch[1]);
    const idx = db.invitations.findIndex((i) => i.id === id);
    if (idx === -1) throw new Error('Invitation not found');
    if (m === 'GET') {
      return hydrateInvitation(db, db.invitations[idx]) as T;
    }
    if (m === 'PATCH') {
      const current = db.invitations[idx];
      const updated: Invitation = {
        ...current,
        ...b,
        id: current.id,
        content: (b.content as Invitation['content']) || current.content,
        design: (b.design as Invitation['design']) || current.design,
        musicSettings: (b.musicSettings as Invitation['musicSettings']) || current.musicSettings,
        version: current.version + 1,
        updatedAt: now,
      };
      db.invitations[idx] = updated;
      writeDb(db);
      return hydrateInvitation(db, updated) as T;
    }
    if (m === 'DELETE') {
      db.invitations.splice(idx, 1);
      db.rsvps = db.rsvps.filter((r) => r.invitationId !== id);
      writeDb(db);
      return { ok: true } as T;
    }
  }

  // ---- PUBLIC ----
  const pubViewMatch = path.match(/^\/public\/([^/]+)\/view$/);
  if (pubViewMatch && m === 'POST') {
    const slug = decodeURIComponent(pubViewMatch[1]).toLowerCase();
    const inv = db.invitations.find((i) => i.slug.toLowerCase() === slug);
    if (inv) {
      inv.viewCount = (inv.viewCount ?? 0) + 1;
      writeDb(db);
    }
    return { ok: true } as T;
  }

  const pubRsvpMatch = path.match(/^\/public\/([^/]+)\/rsvp$/);
  if (pubRsvpMatch && m === 'POST') {
    const slug = decodeURIComponent(pubRsvpMatch[1]).toLowerCase();
    const inv = db.invitations.find((i) => i.slug.toLowerCase() === slug);
    const attendance = (b.attendanceStatus || b.attendance || 'attending') as AttendanceStatus;
    const entry: RsvpResponse = {
      id: `demo-rsvp-${Date.now()}`,
      invitationId: inv?.id || 'demo-inv-1',
      invitationTitle: inv?.title || 'Demo Invitation',
      invitationSlug: inv?.slug || slug,
      guestName: String(b.guestName || 'Guest'),
      phone: b.phone ? String(b.phone) : null,
      attendance,
      guestCount: Number(b.guestCount ?? (attendance === 'not_attending' ? 0 : 1)),
      message: b.message ? String(b.message) : null,
      createdAt: now,
    };
    db.rsvps.unshift(entry);
    writeDb(db);
    return entry as T;
  }

  const pubMatch = path.match(/^\/public\/([^/]+)$/);
  if (pubMatch && m === 'GET') {
    const slug = decodeURIComponent(pubMatch[1]);
    const inv = getDemoInvitationBySlugClient(slug);
    if (!inv) throw new Error('Invitation unavailable');
    return inv as T;
  }

  // ---- RSVPs ----
  if (path === '/rsvps' && m === 'GET') {
    let list = [...db.rsvps];
    const search = (qs.get('search') || '').trim().toLowerCase();
    const att = qs.get('attendance');
    if (att && att !== 'all') list = list.filter((r) => r.attendance === att);
    if (search) {
      list = list.filter(
        (r) =>
          r.guestName.toLowerCase().includes(search) ||
          (r.phone || '').toLowerCase().includes(search) ||
          (r.invitationTitle || '').toLowerCase().includes(search) ||
          (r.message || '').toLowerCase().includes(search)
      );
    }
    return list as T;
  }

  const rsvpDelMatch = path.match(/^\/rsvps\/([^/]+)$/);
  if (rsvpDelMatch && m === 'DELETE') {
    const id = decodeURIComponent(rsvpDelMatch[1]);
    db.rsvps = db.rsvps.filter((r) => r.id !== id);
    writeDb(db);
    return { ok: true } as T;
  }

  // ---- ANALYTICS ----
  if (path === '/analytics/overview' && m === 'GET') {
    const totalViews = db.invitations.reduce((sum, i) => sum + (i.viewCount ?? 0), 0);
    const attending = db.rsvps.filter((r) => r.attendance === 'attending');
    const overview: AnalyticsOverview = {
      totalInvitations: db.invitations.length,
      publishedInvitations: db.invitations.filter((i) => i.status === 'published').length,
      draftInvitations: db.invitations.filter((i) => i.status === 'draft').length,
      archivedInvitations: db.invitations.filter((i) => i.status === 'archived').length,
      totalViews,
      estimatedUniqueVisitors: Math.round(totalViews * 0.72),
      totalRsvps: db.rsvps.length,
      attending: attending.length,
      attendingHeadcount: attending.reduce((sum, r) => sum + (r.guestCount || 0), 0),
      notAttending: db.rsvps.filter((r) => r.attendance === 'not_attending').length,
      maybe: db.rsvps.filter((r) => r.attendance === 'maybe').length,
      recentRsvps: db.rsvps.slice(0, 8),
      topInvitations: [...db.invitations]
        .sort((a, bInv) => (bInv.viewCount ?? 0) - (a.viewCount ?? 0))
        .slice(0, 5)
        .map((i) => ({
          id: i.id,
          title: i.title,
          slug: i.slug,
          status: i.status,
          viewCount: i.viewCount ?? 0,
          rsvpCount: db.rsvps.filter((r) => r.invitationId === i.id).length,
        })),
    };
    return overview as T;
  }

  const invAnalyticsMatch = path.match(/^\/analytics\/invitations\/([^/]+)$/);
  if (invAnalyticsMatch && m === 'GET') {
    const id = decodeURIComponent(invAnalyticsMatch[1]);
    const inv = db.invitations.find((i) => i.id === id);
    const rsvps = db.rsvps.filter((r) => r.invitationId === id);
    const attending = rsvps.filter((r) => r.attendance === 'attending');
    const views = inv?.viewCount ?? 0;
    const stats: InvitationAnalytics = {
      invitationId: id,
      totalViews: views,
      estimatedUniqueVisitors: Math.round(views * 0.74),
      totalRsvps: rsvps.length,
      attending: attending.length,
      attendingHeadcount: attending.reduce((s, r) => s + (r.guestCount || 0), 0),
      notAttending: rsvps.filter((r) => r.attendance === 'not_attending').length,
      maybe: rsvps.filter((r) => r.attendance === 'maybe').length,
      viewsByDay: [
        { date: 'Day 1', views: Math.round(views * 0.09) },
        { date: 'Day 2', views: Math.round(views * 0.14) },
        { date: 'Day 3', views: Math.round(views * 0.11) },
        { date: 'Day 4', views: Math.round(views * 0.18) },
        { date: 'Day 5', views: Math.round(views * 0.15) },
        { date: 'Day 6', views: Math.round(views * 0.19) },
        { date: 'Today', views: Math.round(views * 0.14) },
      ],
      deviceBreakdown: [
        { deviceType: 'Mobile', count: Math.round(views * 0.78) },
        { deviceType: 'Desktop', count: Math.round(views * 0.18) },
        { deviceType: 'Tablet', count: Math.round(views * 0.04) },
      ],
    };
    return stats as T;
  }

  // ---- MEDIA ----
  if (path === '/media' && m === 'GET') {
    const invId = qs.get('invitationId');
    return (invId ? db.media.filter((x) => x.invitationId === invId) : db.media) as T;
  }

  const mediaDelMatch = path.match(/^\/media\/([^/]+)$/);
  if (mediaDelMatch && m === 'DELETE') {
    const id = decodeURIComponent(mediaDelMatch[1]);
    db.media = db.media.filter((x) => x.id !== id);
    writeDb(db);
    return { ok: true } as T;
  }

  // ---- MUSIC ----
  if (path === '/music' && m === 'GET') {
    return db.music as T;
  }

  if (path === '/music/youtube' && m === 'POST') {
    const custom = createCustomYoutubeTrack(
      String(b.youtubeUrl || ''),
      b.title ? String(b.title) : null
    );
    if (!custom) throw new Error('Invalid YouTube URL');
    if (b.artist) custom.artist = String(b.artist);
    if (b.category) custom.category = String(b.category);
    db.music = [custom, ...db.music];
    writeDb(db);
    return custom as T;
  }

  const musicDelMatch = path.match(/^\/music\/([^/]+)$/);
  if (musicDelMatch && m === 'DELETE') {
    const id = decodeURIComponent(musicDelMatch[1]);
    db.music = db.music.filter((x) => x.id !== id);
    writeDb(db);
    return { ok: true } as T;
  }

  // ---- SETTINGS ----
  if (path === '/settings' && m === 'GET') {
    return db.settings as T;
  }
  if (path === '/settings' && m === 'PATCH') {
    db.settings = { ...db.settings, ...b, updatedAt: now };
    writeDb(db);
    return db.settings as T;
  }

  // ---- ADMIN PAYMENTS ----
  if (path === '/admin/payments' && m === 'GET') {
    const rows = db.invitations.map((inv) => ({
      id: inv.id,
      title: inv.title,
      slug: inv.slug,
      status: inv.status,
      paymentStatus: inv.paymentStatus || 'unpaid',
      paymentAmountBdt: inv.paymentAmountBdt || 600,
      paymentRef: inv.paymentRef,
      paymentNote: inv.paymentNote,
      paidAt: inv.paidAt,
      updatedAt: inv.updatedAt,
      ownerName: db.owner.name,
      ownerEmail: db.owner.email,
      ownerPhone: db.owner.phone,
    }));
    return rows as T;
  }

  const adminPayMatch = path.match(/^\/admin\/invitations\/([^/]+)\/(approve-payment|reject-payment)$/);
  if (adminPayMatch && m === 'POST') {
    const id = decodeURIComponent(adminPayMatch[1]);
    const op = adminPayMatch[2];
    const inv = db.invitations.find((i) => i.id === id);
    if (!inv) throw new Error('Invitation not found');
    inv.paymentStatus = op === 'approve-payment' ? 'paid' : 'unpaid';
    inv.paidAt = op === 'approve-payment' ? now : null;
    inv.updatedAt = now;
    writeDb(db);
    return hydrateInvitation(db, inv) as T;
  }

  return { ok: true } as T;
}

export async function handleDemoUpload<T>(
  path: string,
  formData: FormData,
  onProgress?: (percent: number) => void
): Promise<T> {
  onProgress?.(30);
  const file = formData.get('file') as File | null;
  if (!file) throw new Error('No file provided');
  const db = readDb();
  const now = new Date().toISOString();

  if (path.includes('/music/upload')) {
    const objectUrl = URL.createObjectURL(file);
    onProgress?.(75);
    const track: MusicTrack = {
      id: `demo-track-${Date.now()}`,
      title: String(formData.get('title') || file.name.replace(/\.[^.]+$/, '')),
      artist: String(formData.get('artist') || 'Personal Upload (Demo)'),
      category: String(formData.get('category') || 'Romantic'),
      source: 'upload',
      audioUrl: objectUrl,
      storageProvider: 'local-demo',
      durationSeconds: Number(formData.get('durationSeconds') || 0),
      fileSizeBytes: file.size,
      mimeType: file.type || 'audio/mpeg',
      license: 'Personal Upload (Browser Session)',
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    db.music.unshift(track);
    writeDb(db);
    onProgress?.(100);
    return track as T;
  }

  // Image upload -> Data URL so previews survive reloads in demo mode
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.readAsDataURL(file);
  });
  onProgress?.(80);
  const item: MediaItem = {
    id: `demo-media-${Date.now()}`,
    invitationId: formData.get('invitationId') ? String(formData.get('invitationId')) : null,
    role: (formData.get('role') as MediaItem['role']) || 'gallery',
    url: dataUrl,
    storageKey: `demo/${file.name}`,
    storageProvider: 'local-demo',
    originalFilename: file.name,
    mimeType: file.type || 'image/jpeg',
    sizeBytes: file.size,
    focalPoint: { x: 50, y: 50, zoom: 1 },
    sortOrder: 0,
    createdAt: now,
  };
  db.media.unshift(item);
  writeDb(db);
  onProgress?.(100);
  return item as T;
}

export function handleDemoCsvExport(path: string, filename: string): void {
  if (typeof window === 'undefined') return;
  const db = readDb();
  const invMatch = path.match(/^\/invitations\/([^/]+)\/rsvps\/export/);
  const rows = invMatch
    ? db.rsvps.filter((r) => r.invitationId === decodeURIComponent(invMatch[1]))
    : db.rsvps;

  const header = ['Guest Name', 'Phone', 'Invitation', 'Attendance', 'Guest Count', 'Message', 'Date'];
  const lines = [
    header.map(csvCell).join(','),
    ...rows.map((r) =>
      [
        r.guestName,
        r.phone || '',
        r.invitationTitle || '',
        r.attendance,
        r.guestCount,
        r.message || '',
        r.createdAt,
      ]
        .map(csvCell)
        .join(',')
    ),
  ];
  const blob = new Blob([`\uFEFF${lines.join('\r\n')}`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
