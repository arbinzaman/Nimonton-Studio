'use client';

import * as React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Play,
  Pause,
  Upload,
  Loader2,
  Trash2,
  Check,
  Music2,
  ExternalLink,
  Link2,
} from 'lucide-react';
import { apiRequest, uploadWithProgress, ApiError } from '@/lib/apiClient';
import { useToast } from '@/components/feedback/ToastProvider';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { formatDuration } from '@/lib/utils';
import {
  buildYouTubeEmbedUrl,
  buildYouTubeWatchUrl,
  createCustomYoutubeTrack,
  extractYouTubeVideoId,
  mergeTracksWithCuratedYoutube,
} from '@/lib/youtubeMusic';
import type { MusicSettings, MusicTrack } from '@/types';

export function EditorMusicPanel({
  selectedTrackId,
  musicSettings,
  onSelectTrack,
  onSettingsChange,
}: {
  selectedTrackId?: string | null;
  musicSettings: MusicSettings;
  onSelectTrack: (track: MusicTrack | null) => void;
  onSettingsChange: (next: MusicSettings) => void;
}) {
  const qc = useQueryClient();
  const toast = useToast();
  const previewAudioRef = React.useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = React.useState<string | null>(null);
  const [previewYoutubeId, setPreviewYoutubeId] = React.useState<string | null>(null);
  const [uploading, setUploading] = React.useState(false);
  const [progress, setProgress] = React.useState(0);

  // Custom YouTube Wedding Song form
  const [youtubeUrl, setYoutubeUrl] = React.useState(musicSettings.customYoutubeUrl || '');
  const [youtubeTitle, setYoutubeTitle] = React.useState(musicSettings.customYoutubeTitle || '');
  const [savingYoutube, setSavingYoutube] = React.useState(false);

  const { data: apiTracks = [], isLoading } = useQuery({
    queryKey: ['music'],
    queryFn: () => apiRequest<MusicTrack[]>('/music'),
  });

  const tracks = React.useMemo(
    () => mergeTracksWithCuratedYoutube(apiTracks),
    [apiTracks]
  );

  React.useEffect(() => {
    return () => {
      previewAudioRef.current?.pause();
    };
  }, []);

  const stopAllPreviews = () => {
    previewAudioRef.current?.pause();
    setPreviewYoutubeId(null);
    setPlayingId(null);
  };

  const togglePreview = (track: MusicTrack) => {
    if (playingId === track.id) {
      stopAllPreviews();
      return;
    }

    stopAllPreviews();
    const ytId = extractYouTubeVideoId(track.audioUrl);
    if (ytId) {
      setPreviewYoutubeId(ytId);
      setPlayingId(track.id);
      return;
    }

    if (!previewAudioRef.current) {
      previewAudioRef.current = new Audio();
      previewAudioRef.current.onended = () => setPlayingId(null);
    }
    const el = previewAudioRef.current;
    el.src = track.audioUrl;
    el.volume = musicSettings.volume ?? 0.65;
    void el.play().catch(() => toast.error('Audio preview blocked by browser'));
    setPlayingId(track.id);
  };

  const handleSaveYoutube = async () => {
    const ytId = extractYouTubeVideoId(youtubeUrl);
    if (!ytId) {
      toast.error('Invalid YouTube link', 'Paste a valid youtube.com/watch?v=... or youtu.be/... link.');
      return;
    }
    const cleanTitle = youtubeTitle.trim() || 'Custom YouTube Wedding Song';
    const watchUrl = buildYouTubeWatchUrl(ytId);
    setSavingYoutube(true);
    try {
      const saved = await apiRequest<MusicTrack>('/music/youtube', {
        method: 'POST',
        body: {
          youtubeUrl: watchUrl,
          title: cleanTitle,
          category: 'Wedding',
        },
      });
      await qc.invalidateQueries({ queryKey: ['music'] });
      onSelectTrack(saved);
      onSettingsChange({
        ...musicSettings,
        enabled: true,
        customYoutubeUrl: watchUrl,
        customYoutubeTitle: saved.title,
      });
      toast.success('YouTube wedding song attached', saved.title);
    } catch {
      // Fallback: attach directly in invitation musicSettings so it still plays publicly
      const fallbackTrack = createCustomYoutubeTrack(watchUrl, cleanTitle);
      if (fallbackTrack) {
        onSelectTrack(null);
        onSettingsChange({
          ...musicSettings,
          enabled: true,
          customYoutubeUrl: watchUrl,
          customYoutubeTitle: fallbackTrack.title,
        });
        toast.success('YouTube wedding song saved', fallbackTrack.title);
      }
    } finally {
      setSavingYoutube(false);
    }
  };

  const handleUploadMp3 = async (file: File) => {
    if (file.size > 15 * 1024 * 1024) {
      toast.error('File too large', 'Maximum MP3 size is 15 MB.');
      return;
    }
    setUploading(true);
    setProgress(0);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('title', file.name.replace(/\.[^/.]+$/, ''));
    fd.append('category', 'Romantic');
    try {
      const created = await uploadWithProgress<MusicTrack>('/music/upload', fd, setProgress);
      await qc.invalidateQueries({ queryKey: ['music'] });
      onSelectTrack(created);
      onSettingsChange({ ...musicSettings, enabled: true });
      toast.success('MP3 uploaded & selected', created.title);
    } catch (err) {
      toast.error('MP3 upload failed', err instanceof ApiError ? err.message : 'Try again.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const selectedTrack =
    tracks.find((t) => t.id === selectedTrackId) ||
    (musicSettings.customYoutubeUrl
      ? createCustomYoutubeTrack(musicSettings.customYoutubeUrl, musicSettings.customYoutubeTitle)
      : null);

  return (
    <div className="space-y-6 pb-8">
      {/* Hidden YouTube preview iframe */}
      {previewYoutubeId && (
        <iframe
          key={previewYoutubeId}
          src={buildYouTubeEmbedUrl(previewYoutubeId, true)}
          title="YouTube preview player"
          allow="autoplay; encrypted-media"
          className="fixed -bottom-12 -left-12 h-px w-px opacity-0 pointer-events-none border-0"
          aria-hidden="true"
        />
      )}

      {/* Settings toggles */}
      <div className="space-y-3 rounded-xl border border-sand bg-beige/40 p-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-charcoal">Enable Background Music</span>
          <Switch
            checked={musicSettings.enabled}
            onCheckedChange={(enabled) => onSettingsChange({ ...musicSettings, enabled })}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-stone-muted">Play on Envelope Open</span>
          <Switch
            checked={musicSettings.autoplay}
            onCheckedChange={(autoplay) => onSettingsChange({ ...musicSettings, autoplay })}
          />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs text-stone-muted">Show Floating Player</span>
          <Switch
            checked={musicSettings.showPlayer}
            onCheckedChange={(showPlayer) => onSettingsChange({ ...musicSettings, showPlayer })}
          />
        </div>
        <div className="space-y-1.5 pt-2">
          <div className="flex justify-between text-[11px] text-stone-muted">
            <span>Volume</span>
            <span>{Math.round(musicSettings.volume * 100)}%</span>
          </div>
          <Slider
            value={[musicSettings.volume]}
            min={0}
            max={1}
            step={0.05}
            onValueChange={([v]) => onSettingsChange({ ...musicSettings, volume: v ?? 0.65 })}
          />
        </div>
      </div>

      {/* Selected Track Summary */}
      {selectedTrack ? (
        <div className="rounded-xl border border-gold/40 bg-gold-soft/50 p-3.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <Music2 className="h-4 w-4 text-gold-deep shrink-0" />
            <div className="min-w-0">
              <p className="text-xs font-medium text-charcoal truncate">{selectedTrack.title}</p>
              <p className="text-[10px] text-stone-muted truncate">
                {extractYouTubeVideoId(selectedTrack.audioUrl) ? 'YouTube · ' : ''}
                {selectedTrack.category}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-crimson"
            onClick={() => {
              onSelectTrack(null);
              onSettingsChange({
                ...musicSettings,
                customYoutubeUrl: null,
                customYoutubeTitle: null,
              });
            }}
            aria-label="Remove music"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ) : (
        <p className="text-xs text-stone-muted">
          No custom track chosen — your template&apos;s curated YouTube wedding song will play automatically.
        </p>
      )}

      {/* Paste Any YouTube Wedding Song Link */}
      <div className="rounded-xl border border-sand bg-cream p-3.5 space-y-2.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-charcoal">
          <Link2 className="h-3.5 w-3.5 text-[#B91C1C]" />
          <span>YouTube Wedding Music Link</span>
        </div>
        <Input
          value={youtubeUrl}
          onChange={(e) => setYoutubeUrl(e.target.value)}
          placeholder="https://www.youtube.com/watch?v=..."
          className="h-9 text-xs"
        />
        <Input
          value={youtubeTitle}
          onChange={(e) => setYoutubeTitle(e.target.value)}
          placeholder="Song title (optional)"
          className="h-9 text-xs"
        />
        <Button
          type="button"
          variant="gold"
          size="sm"
          className="w-full"
          disabled={savingYoutube || !youtubeUrl.trim()}
          onClick={() => void handleSaveYoutube()}
        >
          {savingYoutube ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Saving...
            </>
          ) : (
            'Use YouTube Song'
          )}
        </Button>
      </div>

      {/* Upload Personal MP3 */}
      <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-sand-dark bg-cream p-4 text-center cursor-pointer hover:border-gold transition-colors">
        <input
          type="file"
          accept="audio/mpeg,.mp3"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void handleUploadMp3(f);
            e.target.value = '';
          }}
        />
        {uploading ? (
          <div className="flex items-center gap-2 text-xs text-stone-muted">
            <Loader2 className="h-4 w-4 animate-spin text-gold" />
            Uploading MP3... {progress}%
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs font-medium text-charcoal">
            <Upload className="h-4 w-4 text-gold-deep" />
            Upload Personal MP3
          </div>
        )}
      </label>

      {/* Track List */}
      <div className="space-y-2">
        <Label>Curated YouTube &amp; Library Tracks ({tracks.length})</Label>
        {isLoading ? (
          <p className="text-xs text-stone-muted">Loading tracks...</p>
        ) : (
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {tracks.map((track) => {
              const ytId = extractYouTubeVideoId(track.audioUrl);
              const isSelected =
                track.id === selectedTrackId ||
                (Boolean(ytId) &&
                  Boolean(musicSettings.customYoutubeUrl) &&
                  extractYouTubeVideoId(musicSettings.customYoutubeUrl) === ytId);
              const isPlaying = playingId === track.id;
              return (
                <div
                  key={track.id}
                  className={`flex items-center gap-2.5 rounded-xl border p-2.5 transition-colors ${
                    isSelected ? 'border-gold bg-gold-soft/40' : 'border-sand bg-cream'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => togglePreview(track)}
                    className="h-8 w-8 shrink-0 rounded-full bg-charcoal text-gold flex items-center justify-center"
                    aria-label={isPlaying ? 'Pause preview' : 'Play preview'}
                  >
                    {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 ml-0.5" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-charcoal truncate">{track.title}</p>
                    <p className="flex items-center gap-1.5 text-[10px] text-stone-muted truncate">
                      {ytId && (
                        <span className="rounded bg-[#DC2626]/12 px-1 text-[9px] font-semibold text-[#B91C1C]">
                          YT
                        </span>
                      )}
                      <span className="truncate">
                        {track.category} · {formatDuration(track.durationSeconds)}
                      </span>
                    </p>
                  </div>
                  {ytId && (
                    <a
                      href={buildYouTubeWatchUrl(ytId)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 text-stone-muted hover:text-[#B91C1C]"
                      aria-label="Open on YouTube"
                    >
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (track.id.startsWith('yt-')) {
                        onSelectTrack(null);
                        onSettingsChange({
                          ...musicSettings,
                          enabled: true,
                          customYoutubeUrl: track.audioUrl,
                          customYoutubeTitle: track.title,
                        });
                      } else {
                        onSelectTrack(track);
                        onSettingsChange({
                          ...musicSettings,
                          enabled: true,
                          customYoutubeUrl: null,
                          customYoutubeTitle: null,
                        });
                      }
                    }}
                    className={`rounded-full px-2.5 py-1 text-[10px] font-medium transition-colors ${
                      isSelected
                        ? 'bg-gold text-cream'
                        : 'bg-beige text-charcoal hover:bg-sand'
                    }`}
                  >
                    {isSelected ? <Check className="h-3 w-3" /> : 'Use'}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
