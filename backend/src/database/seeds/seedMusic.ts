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
  },
  {
    title: 'Ivory Vows',
    artist: 'Nimonton Studio Ensemble',
    category: 'Wedding',
    audioUrl: '/audio/library/ivory-vows.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
  },
  {
    title: 'Shonar Dhaka (Flute Pad)',
    artist: 'Nimonton Studio Ensemble',
    category: 'Bengali Traditional',
    audioUrl: '/audio/library/shonar-dhaka.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
  },
  {
    title: 'Champagne Keys',
    artist: 'Nimonton Studio Ensemble',
    category: 'Piano',
    audioUrl: '/audio/library/champagne-keys.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
  },
  {
    title: 'Salon Strings',
    artist: 'Nimonton Studio Ensemble',
    category: 'Classical',
    audioUrl: '/audio/library/salon-strings.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
  },
  {
    title: 'Marigold Lights',
    artist: 'Nimonton Studio Ensemble',
    category: 'Celebration',
    audioUrl: '/audio/library/marigold-lights.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
  },
  {
    title: 'Starlit Courtyard',
    artist: 'Nimonton Studio Ensemble',
    category: 'Cinematic',
    audioUrl: '/audio/library/starlit-courtyard.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
  },
  {
    title: 'Golden Wish',
    artist: 'Nimonton Studio Ensemble',
    category: 'Birthday',
    audioUrl: '/audio/library/golden-wish.wav',
    durationSeconds: 16,
    mimeType: 'audio/wav',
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
          durationSeconds: track.durationSeconds,
          mimeType: track.mimeType,
          license: 'CC0 1.0 Universal — Original Royalty-Cleared Composition',
          attribution: 'Composed originally for Nimonton Studio (no external attribution required).',
          isActive: true,
          updatedAt: new Date(),
        })
        .where(eq(musicTracks.id, existing[0].id));
    } else {
      await db.insert(musicTracks).values({
        ...track,
        source: 'library',
        storageProvider: 'library',
        license: 'CC0 1.0 Universal — Original Royalty-Cleared Composition',
        attribution: 'Composed originally for Nimonton Studio (no external attribution required).',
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
