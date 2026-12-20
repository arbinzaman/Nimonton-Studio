'use client';

import * as React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Play,
  Pause,
  Upload,
  Trash2,
  Loader2,
  Volume2,
  Music2,
  ShieldCheck,
  Search,
} from 'lucide-react';
import { apiRequest, uploadWithProgress, ApiError } from '@/lib/apiClient';
import { useToast } from '@/components/feedback/ToastProvider';
import { LoadingState, EmptyState, ErrorState } from '@/components/feedback/States';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { formatDuration, formatFileSize } from '@/lib/utils';
import type { MusicTrack } from '@/types';

const MUSIC_CATEGORIES = [
  'All',
  'Romantic',
  'Wedding',
  'Bengali Traditional',
  'Piano',
  'Classical',
  'Celebration',
  'Cinematic',
  'Birthday',
];

function extractAudioDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio(url);
    audio.onloadedmetadata = () => {
      const secs = Number.isFinite(audio.duration) ? Math.round(audio.duration) : 0;
      URL.revokeObjectURL(url);
      resolve(secs);
    };
    audio.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(0);
    };
  });
}

export function MusicStudio() {
  const qc = useQueryClient();
  const toast = useToast();
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  const [playingId, setPlayingId] = React.useState<string | null>(null);
  const [volume, setVolume] = React.useState(0.75);
  const [category, setCategory] = React.useState('All');
  const [search, setSearch] = React.useState('');

  // Upload form
  const [selectedFile, setSelectedFile] = React.useState<File | null>(null);
  const [trackTitle, setTrackTitle] = React.useState('');
  const [trackArtist, setTrackArtist] = React.useState('');
  const [trackCategory, setTrackCategory] = React.useState('Romantic');
  const [uploading, setUploading] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  const { data: tracks = [], isLoading, error, refetch } = useQuery({
    queryKey: ['music'],
    queryFn: () => apiRequest<MusicTrack[]>('/music'),
  });

  React.useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
  }, [volume]);

  React.useEffect(() => {
    return () => {
      audioRef.current?.pause();
    };
  }, []);

  const togglePlay = (track: MusicTrack) => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.onended = () => setPlayingId(null);
    }
    const el = audioRef.current;
    if (playingId === track.id) {
      el.pause();
      setPlayingId(null);
      return;
    }
    el.src = track.audioUrl;
    el.volume = volume;
    void el.play().catch(() => toast.error('Playback error', 'Could not play this audio file.'));
    setPlayingId(track.id);
  };

  const deleteTrack = useMutation({
    mutationFn: (id: string) => apiRequest(`/music/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['music'] });
      toast.info('Track deleted');
    },
    onError: (err) => {
      toast.error('Delete failed', err instanceof ApiError ? err.message : 'Try again.');
    },
  });

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Select an MP3 file first');
      return;
    }
    if (selectedFile.size > 15 * 1024 * 1024) {
      toast.error('File exceeds 15 MB limit');
      return;
    }

    setUploading(true);
    setProgress(0);
    const duration = await extractAudioDuration(selectedFile);

    const fd = new FormData();
    fd.append('file', selectedFile);
    fd.append('title', trackTitle.trim() || selectedFile.name.replace(/\.[^/.]+$/, ''));
    fd.append('artist', trackArtist.trim() || 'Personal Upload');
    fd.append('category', trackCategory);
    fd.append('durationSeconds', String(duration));

    try {
      await uploadWithProgress<MusicTrack>('/music/upload', fd, setProgress);
      await qc.invalidateQueries({ queryKey: ['music'] });
      setSelectedFile(null);
      setTrackTitle('');
      setTrackArtist('');
      toast.success('Track uploaded', 'Ready to attach to any invitation.');
    } catch (err) {
      toast.error('Upload failed', err instanceof ApiError ? err.message : 'Try again.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const libraryTracks = tracks
    .filter((t) => t.source === 'library')
    .filter((t) => category === 'All' || t.category === category)
    .filter(
      (t) =>
        !search.trim() ||
        `${t.title} ${t.artist} ${t.category}`.toLowerCase().includes(search.toLowerCase())
    );

  const uploadedTracks = tracks.filter((t) => t.source === 'upload');

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-gold-deep mb-1">Soundtrack Atelier</p>
          <h1 className="font-display text-4xl font-medium text-charcoal">Music Studio</h1>
          <p className="text-sm text-stone-muted mt-1">
            Upload personal MP3 soundtracks or choose from our royalty-cleared built-in library.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-full border border-sand bg-cream px-4 py-2">
          <Volume2 className="h-4 w-4 text-gold-deep" />
          <div className="w-24">
            <Slider
              value={[volume]}
              min={0}
              max={1}
              step={0.05}
              onValueChange={([v]) => setVolume(v ?? 0.75)}
            />
          </div>
          <span className="text-xs text-stone-muted w-8 text-right">{Math.round(volume * 100)}%</span>
        </div>
      </div>

      {isLoading ? (
        <LoadingState label="Loading music library..." />
      ) : error ? (
        <ErrorState
          message={error instanceof ApiError ? error.message : 'Could not load music tracks.'}
          onRetry={() => refetch()}
        />
      ) : (
        <Tabs defaultValue="library">
          <TabsList>
            <TabsTrigger value="library">Built-in Music Library ({libraryTracks.length})</TabsTrigger>
            <TabsTrigger value="uploads">Personal MP3 Uploads ({uploadedTracks.length})</TabsTrigger>
          </TabsList>

          {/* Built-in Library */}
          <TabsContent value="library" className="space-y-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="h-4 w-4 text-stone-light absolute left-4 top-1/2 -translate-y-1/2" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search melodies..."
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {MUSIC_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition-colors ${
                    category === cat
                      ? 'bg-charcoal text-cream border-charcoal'
                      : 'bg-cream text-stone-muted border-sand hover:border-gold'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {libraryTracks.length === 0 ? (
              <EmptyState
                icon={<Music2 className="h-5 w-5" />}
                title="No tracks found"
                description="Seed the built-in music library with `npm run seed:music` or clear your filters."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {libraryTracks.map((track) => {
                  const isPlaying = playingId === track.id;
                  return (
                    <Card key={track.id} className="p-5 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => togglePlay(track)}
                        className="h-12 w-12 shrink-0 rounded-full bg-charcoal text-gold flex items-center justify-center hover:bg-charcoal-soft transition-colors"
                        aria-label={isPlaying ? 'Pause' : 'Play'}
                      >
                        {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
                      </button>
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-display text-xl text-charcoal truncate">{track.title}</h3>
                          <Badge variant="gold" className="text-[10px] py-0 px-2">
                            {track.category}
                          </Badge>
                        </div>
                        <p className="text-xs text-stone-muted truncate">
                          {track.artist} · {formatDuration(track.durationSeconds)}
                        </p>
                        <p className="inline-flex items-center gap-1 text-[10px] text-sage">
                          <ShieldCheck className="h-3 w-3" /> {track.license}
                        </p>
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Personal MP3 Uploads */}
          <TabsContent value="uploads" className="space-y-6">
            <Card className="p-6">
              <h3 className="font-display text-2xl text-charcoal mb-4">Upload Personal MP3</h3>
              <form onSubmit={handleUploadSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <Label>Track Title</Label>
                    <Input
                      value={trackTitle}
                      onChange={(e) => setTrackTitle(e.target.value)}
                      placeholder="e.g. Our Wedding Song"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Artist / Note</Label>
                    <Input
                      value={trackArtist}
                      onChange={(e) => setTrackArtist(e.target.value)}
                      placeholder="Optional"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Category</Label>
                    <select
                      value={trackCategory}
                      onChange={(e) => setTrackCategory(e.target.value)}
                      className="flex h-11 w-full rounded-xl border border-sand-dark bg-cream px-3 text-sm"
                    >
                      {MUSIC_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="flex items-center justify-center rounded-xl border border-dashed border-sand-dark bg-beige/40 p-6 cursor-pointer hover:border-gold transition-colors">
                  <input
                    type="file"
                    accept="audio/mpeg,.mp3"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setSelectedFile(f);
                        if (!trackTitle) setTrackTitle(f.name.replace(/\.[^/.]+$/, ''));
                      }
                    }}
                  />
                  <div className="flex items-center gap-3 text-sm text-charcoal">
                    <Upload className="h-5 w-5 text-gold-deep" />
                    <span>
                      {selectedFile
                        ? `${selectedFile.name} (${formatFileSize(selectedFile.size)})`
                        : 'Click to choose an MP3 file (max 15 MB)'}
                    </span>
                  </div>
                </label>

                {uploading && (
                  <div className="w-full bg-beige rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gold h-full transition-all"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                )}

                <Button type="submit" variant="gold" disabled={uploading || !selectedFile}>
                  {uploading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Uploading... {progress}%
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" />
                      Upload Track
                    </>
                  )}
                </Button>
              </form>
            </Card>

            {uploadedTracks.length === 0 ? (
              <EmptyState
                icon={<Music2 className="h-5 w-5" />}
                title="No personal uploads yet"
                description="Upload your favorite MP3 soundtrack above and pair it with any invitation."
              />
            ) : (
              <div className="space-y-3">
                {uploadedTracks.map((track) => {
                  const isPlaying = playingId === track.id;
                  return (
                    <Card key={track.id} className="p-4 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => togglePlay(track)}
                          className="h-10 w-10 shrink-0 rounded-full bg-charcoal text-gold flex items-center justify-center"
                        >
                          {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
                        </button>
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-charcoal truncate">{track.title}</p>
                          <p className="text-xs text-stone-muted truncate">
                            {track.artist} · {track.category} · {formatDuration(track.durationSeconds)}
                            {track.fileSizeBytes ? ` · ${formatFileSize(track.fileSizeBytes)}` : ''}
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-crimson"
                        onClick={() => deleteTrack.mutate(track.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}
