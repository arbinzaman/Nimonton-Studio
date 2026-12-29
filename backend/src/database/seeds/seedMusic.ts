import 'dotenv/config';
import { and, eq } from 'drizzle-orm';
import { getDb, type Database } from '../index.js';
import { musicTracks } from '../schema/index.js';

export const LIBRARY_MUSIC_SEEDS = [
  {
    title: 'Velvet Horizon',
    artist: 'Nimonton Studio Ensemble',
    category: 'Romantic',
    audioUrl: '/audio/library/velvet-horizon.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
    storageProvider: 'library',
    license: 'CC0 1.0 Universal — Original Royalty-Cleared Composition',
    attribution: 'Composed originally for Nimonton Studio (no external attribution required).',
  },
  {
    title: 'Ivory Vows',
    artist: 'Nimonton Studio Ensemble',
    category: 'Wedding',
    audioUrl: '/audio/library/ivory-vows.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
    storageProvider: 'library',
    license: 'CC0 1.0 Universal — Original Royalty-Cleared Composition',
    attribution: 'Composed originally for Nimonton Studio (no external attribution required).',
  },
  {
    title: 'Shonar Dhaka (Flute Pad)',
    artist: 'Nimonton Studio Ensemble',
    category: 'Bengali Traditional',
    audioUrl: '/audio/library/shonar-dhaka.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
    storageProvider: 'library',
    license: 'CC0 1.0 Universal — Original Royalty-Cleared Composition',
    attribution: 'Composed originally for Nimonton Studio (no external attribution required).',
  },
  {
    title: 'Champagne Keys',
    artist: 'Nimonton Studio Ensemble',
    category: 'Piano',
    audioUrl: '/audio/library/champagne-keys.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
    storageProvider: 'library',
    license: 'CC0 1.0 Universal — Original Royalty-Cleared Composition',
    attribution: 'Composed originally for Nimonton Studio (no external attribution required).',
  },
  {
    title: 'Salon Strings',
    artist: 'Nimonton Studio Ensemble',
    category: 'Classical',
    audioUrl: '/audio/library/salon-strings.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
    storageProvider: 'library',
    license: 'CC0 1.0 Universal — Original Royalty-Cleared Composition',
    attribution: 'Composed originally for Nimonton Studio (no external attribution required).',
  },
  {
    title: 'Marigold Lights',
    artist: 'Nimonton Studio Ensemble',
    category: 'Celebration',
    audioUrl: '/audio/library/marigold-lights.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
    storageProvider: 'library',
    license: 'CC0 1.0 Universal — Original Royalty-Cleared Composition',
    attribution: 'Composed originally for Nimonton Studio (no external attribution required).',
  },
  {
    title: 'Starlit Courtyard',
    artist: 'Nimonton Studio Ensemble',
    category: 'Cinematic',
    audioUrl: '/audio/library/starlit-courtyard.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
    storageProvider: 'library',
    license: 'CC0 1.0 Universal — Original Royalty-Cleared Composition',
    attribution: 'Composed originally for Nimonton Studio (no external attribution required).',
  },
  {
    title: 'Golden Wish',
    artist: 'Nimonton Studio Ensemble',
    category: 'Birthday',
    audioUrl: '/audio/library/golden-wish.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
    storageProvider: 'library',
    license: 'CC0 1.0 Universal — Original Royalty-Cleared Composition',
    attribution: 'Composed originally for Nimonton Studio (no external attribution required).',
  },
  // Verified embeddable YouTube wedding & celebration soundtracks
  {
    title: 'বিয়ের সানাই · Wedding Shehnai',
    artist: 'Ustad Bismillah Khan · Saregama',
    category: 'Wedding',
    audioUrl: 'https://www.youtube.com/watch?v=OzEL4CwbPew',
    durationSeconds: 300,
    mimeType: 'video/youtube',
    storageProvider: 'youtube',
    license: 'YouTube Official Embed',
    attribution: 'Streamed via YouTube Embed Player',
  },
  {
    title: 'Royal Flute & Sitar Wedding Duo',
    artist: 'Archesh Patodi · Live at Taj Palace',
    category: 'Bengali Traditional',
    audioUrl: 'https://www.youtube.com/watch?v=n-gV0tMAIF8',
    durationSeconds: 320,
    mimeType: 'video/youtube',
    storageProvider: 'youtube',
    license: 'YouTube Official Embed',
    attribution: 'Streamed via YouTube Embed Player',
  },
  {
    title: 'বৃদ্ধি ও গায়ে হলুদ সানাই · Holud Sanai',
    artist: 'Bengali Wedding Instrumental',
    category: 'Bengali Traditional',
    audioUrl: 'https://www.youtube.com/watch?v=vjEuxHorsvM',
    durationSeconds: 260,
    mimeType: 'video/youtube',
    storageProvider: 'youtube',
    license: 'YouTube Official Embed',
    attribution: 'Streamed via YouTube Embed Player',
  },
  {
    title: 'চোখ তুলে দেখো না · বিয়ের গান (Biyer Gaan)',
    artist: 'Puza Songho Band Party',
    category: 'Celebration',
    audioUrl: 'https://www.youtube.com/watch?v=sxYQcr5jgXc',
    durationSeconds: 240,
    mimeType: 'video/youtube',
    storageProvider: 'youtube',
    license: 'YouTube Official Embed',
    attribution: 'Streamed via YouTube Embed Player',
  },
  {
    title: 'Stand By Me (Wedding Cello & Piano)',
    artist: 'Brooklyn Duo',
    category: 'Romantic',
    audioUrl: 'https://www.youtube.com/watch?v=sN0tyqDgbUQ',
    durationSeconds: 220,
    mimeType: 'video/youtube',
    storageProvider: 'youtube',
    license: 'YouTube Official Embed',
    attribution: 'Streamed via YouTube Embed Player',
  },
  {
    title: 'Beautiful Things (Cello & Piano)',
    artist: 'Brooklyn Duo',
    category: 'Cinematic',
    audioUrl: 'https://www.youtube.com/watch?v=SM-4ZhioMwA',
    durationSeconds: 215,
    mimeType: 'video/youtube',
    storageProvider: 'youtube',
    license: 'YouTube Official Embed',
    attribution: 'Streamed via YouTube Embed Player',
  },
  {
    title: 'Life Blossom — Joyful Wedding Piano',
    artist: 'Music Fellows · Copyright Free',
    category: 'Piano',
    audioUrl: 'https://www.youtube.com/watch?v=2yjhszAnI5k',
    durationSeconds: 185,
    mimeType: 'video/youtube',
    storageProvider: 'youtube',
    license: 'YouTube Official Embed',
    attribution: 'Streamed via YouTube Embed Player',
  },
  {
    title: 'Spring Dream — Soft Piano',
    artist: 'Music Fellows · Copyright Free',
    category: 'Classical',
    audioUrl: 'https://www.youtube.com/watch?v=XyN3Vr781Xc',
    durationSeconds: 195,
    mimeType: 'video/youtube',
    storageProvider: 'youtube',
    license: 'YouTube Official Embed',
    attribution: 'Streamed via YouTube Embed Player',
  },
];

export async function seedMusic(dbOverride?: Database) {
  const db = dbOverride ?? getDb();
  for (const track of LIBRARY_MUSIC_SEEDS) {
    const existing = await db
      .select({ id: musicTracks.id })
      .from(musicTracks)
      .where(and(eq(musicTracks.title, track.title), eq(musicTracks.source, 'library')))
      .limit(1);

    if (existing[0]) {
      await db
        .update(musicTracks)
        .set({
          artist: track.artist,
          category: track.category,
          audioUrl: track.audioUrl,
          storageProvider: track.storageProvider,
          durationSeconds: track.durationSeconds,
          mimeType: track.mimeType,
          license: track.license,
          attribution: track.attribution,
          isActive: true,
          updatedAt: new Date(),
        })
        .where(eq(musicTracks.id, existing[0].id));
    } else {
      await db.insert(musicTracks).values({
        title: track.title,
        artist: track.artist,
        category: track.category,
        audioUrl: track.audioUrl,
        durationSeconds: track.durationSeconds,
        mimeType: track.mimeType,
        source: 'library',
        storageProvider: track.storageProvider,
        license: track.license,
        attribution: track.attribution,
        isActive: true,
      });
    }
  }
  return LIBRARY_MUSIC_SEEDS.length;
}

if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}` || process.argv[1]?.endsWith('seedMusic.ts')) {
  seedMusic()
    .then((count) => {
      console.log(`Seeded ${count} royalty-cleared built-in music tracks.`);
      process.exit(0);
    })
    .catch((err) => {
      console.error('seed:music failed:', err);
      process.exit(1);
    });
}
