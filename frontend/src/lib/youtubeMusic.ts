import type { MusicTrack } from '@/types';

const YT_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

/**
 * Extracts an 11-character YouTube video ID from standard watch, short, embed,
 * or shorts URLs, or returns the input directly if it is already a valid ID.
 */
export function extractYouTubeVideoId(urlOrId?: string | null): string | null {
  if (!urlOrId) return null;
  const trimmed = urlOrId.trim();
  if (!trimmed) return null;

  if (YT_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const seg = parsed.pathname.split('/').filter(Boolean)[0];
      return seg && YT_ID_REGEX.test(seg) ? seg : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && YT_ID_REGEX.test(vParam)) return vParam;

      const parts = parsed.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live' || p === 'v');
      if (markerIdx >= 0 && parts[markerIdx + 1] && YT_ID_REGEX.test(parts[markerIdx + 1])) {
        return parts[markerIdx + 1];
      }
    }
  } catch {
    // Fallback regex for slightly malformed strings
    const match = trimmed.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
    if (match?.[1]) return match[1];
  }

  return null;
}

export function isYouTubeAudioUrl(url?: string | null): boolean {
  return Boolean(extractYouTubeVideoId(url));
}

export function buildYouTubeWatchUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

export function buildYouTubeEmbedUrl(videoId: string, autoplay: boolean): string {
  const params = new URLSearchParams({
    enablejsapi: '1',
    autoplay: autoplay ? '1' : '0',
    controls: '0',
    loop: '1',
    playlist: videoId,
    playsinline: '1',
    rel: '0',
    modestbranding: '1',
  });
  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

const YOUTUBE_SEED_TIMESTAMP = '2026-12-29T00:00:00.000Z';

function makeYoutubeTrack(params: {
  videoId: string;
  title: string;
  artist: string;
  category: string;
  durationSeconds?: number;
}): MusicTrack {
  return {
    id: `yt-${params.videoId}`,
    title: params.title,
    artist: params.artist,
    category: params.category,
    source: 'library',
    audioUrl: buildYouTubeWatchUrl(params.videoId),
    storageProvider: 'youtube',
    durationSeconds: params.durationSeconds ?? 240,
    mimeType: 'video/youtube',
    license: 'YouTube Official Embed',
    attribution: 'Streamed via YouTube Embed Player',
    isActive: true,
    createdAt: YOUTUBE_SEED_TIMESTAMP,
    updatedAt: YOUTUBE_SEED_TIMESTAMP,
  };
}

/**
 * 8 verified embeddable (oEmbed 200, blocked=false) YouTube wedding &
 * celebration soundtracks tailored for Nimonton Studio templates.
 */
export const CURATED_YOUTUBE_WEDDING_TRACKS: MusicTrack[] = [
  makeYoutubeTrack({
    videoId: 'OzEL4CwbPew',
    title: 'বিয়ের সানাই · Wedding Shehnai',
    artist: 'Ustad Bismillah Khan · Saregama',
    category: 'Wedding',
    durationSeconds: 300,
  }),
  makeYoutubeTrack({
    videoId: 'n-gV0tMAIF8',
    title: 'Royal Flute & Sitar Wedding Duo',
    artist: 'Archesh Patodi · Live at Taj Palace',
    category: 'Bengali Traditional',
    durationSeconds: 320,
  }),
  makeYoutubeTrack({
    videoId: 'vjEuxHorsvM',
    title: 'বৃদ্ধি ও গায়ে হলুদ সানাই · Holud Sanai',
    artist: 'Bengali Wedding Instrumental',
    category: 'Bengali Traditional',
    durationSeconds: 260,
  }),
  makeYoutubeTrack({
    videoId: 'sxYQcr5jgXc',
    title: 'চোখ তুলে দেখো না · বিয়ের গান (Biyer Gaan)',
    artist: 'Puza Songho Band Party',
    category: 'Celebration',
    durationSeconds: 240,
  }),
  makeYoutubeTrack({
    videoId: 'sN0tyqDgbUQ',
    title: 'Stand By Me (Wedding Cello & Piano)',
    artist: 'Brooklyn Duo',
    category: 'Romantic',
    durationSeconds: 220,
  }),
  makeYoutubeTrack({
    videoId: 'SM-4ZhioMwA',
    title: 'Beautiful Things (Cello & Piano)',
    artist: 'Brooklyn Duo',
    category: 'Cinematic',
    durationSeconds: 215,
  }),
  makeYoutubeTrack({
    videoId: '2yjhszAnI5k',
    title: 'Life Blossom — Joyful Wedding Piano',
    artist: 'Music Fellows · Copyright Free',
    category: 'Piano',
    durationSeconds: 185,
  }),
  makeYoutubeTrack({
    videoId: 'XyN3Vr781Xc',
    title: 'Spring Dream — Soft Piano',
    artist: 'Music Fellows · Copyright Free',
    category: 'Classical',
    durationSeconds: 195,
  }),
];

const YOUTUBE_BY_ID = new Map(
  CURATED_YOUTUBE_WEDDING_TRACKS.map((track) => [
    extractYouTubeVideoId(track.audioUrl) || track.id,
    track,
  ])
);

const TEMPLATE_YOUTUBE_MAP: Record<string, string> = {
  'royal-gold-wedding': 'n-gV0tMAIF8',
  'traditional-bengali-wedding': 'OzEL4CwbPew',
  'holud-invitation': 'vjEuxHorsvM',
  'romantic-modern-wedding': 'sxYQcr5jgXc',
  'luxury-floral-wedding': 'sN0tyqDgbUQ',
  'engagement-invitation': 'sN0tyqDgbUQ',
  'dark-elegant-wedding': 'SM-4ZhioMwA',
  'grand-reception-soiree': 'SM-4ZhioMwA',
  'minimalist-wedding': 'XyN3Vr781Xc',
  'elegant-anniversary': 'XyN3Vr781Xc',
  'academic-honours-graduation': 'XyN3Vr781Xc',
  'corporate-invitation': 'XyN3Vr781Xc',
  'birthday-celebration': '2yjhszAnI5k',
  'botanical-baby-shower': '2yjhszAnI5k',
  'minimal-general-invitation': '2yjhszAnI5k',
};

export function getTemplateDefaultYoutubeTrack(
  slug?: string | null,
  category?: string | null
): MusicTrack {
  if (slug && TEMPLATE_YOUTUBE_MAP[slug]) {
    const found = YOUTUBE_BY_ID.get(TEMPLATE_YOUTUBE_MAP[slug]);
    if (found) return found;
  }

  const cat = (category || '').toLowerCase();
  if (cat.includes('holud')) return YOUTUBE_BY_ID.get('vjEuxHorsvM')!;
  if (cat.includes('wedding') || cat.includes('reception') || cat.includes('nikah')) {
    return YOUTUBE_BY_ID.get('OzEL4CwbPew')!;
  }
  if (cat.includes('birth')) return YOUTUBE_BY_ID.get('2yjhszAnI5k')!;

  return YOUTUBE_BY_ID.get('n-gV0tMAIF8')!;
}

export function createCustomYoutubeTrack(
  youtubeUrl: string,
  title?: string | null
): MusicTrack | null {
  const videoId = extractYouTubeVideoId(youtubeUrl);
  if (!videoId) return null;
  return {
    id: `yt-custom-${videoId}`,
    title: title?.trim() || 'Custom YouTube Wedding Song',
    artist: 'YouTube Audio',
    category: 'Wedding',
    source: 'upload',
    audioUrl: buildYouTubeWatchUrl(videoId),
    storageProvider: 'youtube',
    durationSeconds: 0,
    mimeType: 'video/youtube',
    license: 'YouTube Official Embed',
    attribution: 'Streamed via YouTube Embed Player',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

/**
 * Merges backend tracks with our curated YouTube wedding tracks, deduplicating
 * by normalized audio URL so every template soundtrack is always available.
 */
export function mergeTracksWithCuratedYoutube(apiTracks: MusicTrack[]): MusicTrack[] {
  const seenUrls = new Set<string>();
  const merged: MusicTrack[] = [];

  for (const track of apiTracks) {
    const key = extractYouTubeVideoId(track.audioUrl) || track.audioUrl.trim();
    if (!seenUrls.has(key)) {
      seenUrls.add(key);
      merged.push(track);
    }
  }

  for (const ytTrack of CURATED_YOUTUBE_WEDDING_TRACKS) {
    const key = extractYouTubeVideoId(ytTrack.audioUrl) || ytTrack.audioUrl.trim();
    if (!seenUrls.has(key)) {
      seenUrls.add(key);
      merged.push(ytTrack);
    }
  }

  return merged;
}
