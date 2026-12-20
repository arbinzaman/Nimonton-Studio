'use client';

import * as React from 'react';
import { Volume2, VolumeX, Play, Pause, Loader2, Music2, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MusicSettings, MusicTrack } from '@/types';

export interface FloatingMusicPlayerProps {
  track?: MusicTrack | null;
  settings: MusicSettings;
  autoStartTrigger?: number;
  className?: string;
}

export function FloatingMusicPlayer({
  track,
  settings,
  autoStartTrigger = 0,
  className,
}: FloatingMusicPlayerProps) {
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(false);
  const [muted, setMuted] = React.useState(false);
  const [volume, setVolume] = React.useState(settings.volume ?? 0.65);
  const [showTapPrompt, setShowTapPrompt] = React.useState(false);

  React.useEffect(() => {
    setVolume(settings.volume ?? 0.65);
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : settings.volume ?? 0.65;
    }
  }, [settings.volume, muted]);

  const tryPlay = React.useCallback(async () => {
    const el = audioRef.current;
    if (!el || !track?.audioUrl) return;
    setError(false);
    setLoading(true);
    try {
      el.volume = muted ? 0 : volume;
      await el.play();
      setPlaying(true);
      setShowTapPrompt(false);
    } catch {
      // Mobile browsers block autoplay prior to user gesture
      setPlaying(false);
      setShowTapPrompt(true);
    } finally {
      setLoading(false);
    }
  }, [track?.audioUrl, muted, volume]);

  // Triggered when guest taps "Open Invitation" on the envelope
  React.useEffect(() => {
    if (autoStartTrigger > 0 && settings.enabled && settings.autoplay && track?.audioUrl) {
      void tryPlay();
    }
  }, [autoStartTrigger, settings.enabled, settings.autoplay, track?.audioUrl, tryPlay]);

  if (!settings.enabled || !settings.showPlayer || !track?.audioUrl) {
    return null;
  }

  const togglePlay = async () => {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      await tryPlay();
    }
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    if (audioRef.current) {
      audioRef.current.volume = next ? 0 : volume;
    }
  };

  return (
    <div className={cn('fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2', className)}>
      <audio
        ref={audioRef}
        src={track.audioUrl}
        loop
        preload="none"
        onWaiting={() => setLoading(true)}
        onCanPlay={() => setLoading(false)}
        onPlaying={() => {
          setLoading(false);
          setPlaying(true);
          setError(false);
        }}
        onPause={() => setPlaying(false)}
        onError={() => {
          setLoading(false);
          setPlaying(false);
          setError(true);
        }}
      />

      {showTapPrompt && !playing && !error && (
        <button
          type="button"
          onClick={() => void togglePlay()}
          className="rounded-full bg-charcoal text-cream px-4 py-1.5 text-[11px] tracking-wide shadow-editorial border border-gold/40 animate-pulse"
        >
          Tap to play music
        </button>
      )}

      <div className="flex items-center gap-2.5 rounded-full border border-gold/45 bg-cream/95 backdrop-blur-md pl-2 pr-3.5 py-2 shadow-editorial">
        <button
          type="button"
          onClick={() => void togglePlay()}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-charcoal text-gold hover:bg-charcoal-soft transition-colors"
          aria-label={playing ? 'Pause music' : 'Play music'}
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : error ? (
            <RotateCcw className="h-4 w-4" />
          ) : playing ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4 ml-0.5" />
          )}
        </button>

        <div className="hidden sm:flex flex-col min-w-0 max-w-[140px]">
          <span className="text-xs font-medium text-charcoal truncate">{track.title}</span>
          <span className="text-[10px] text-stone-muted truncate">
            {error ? 'Tap to retry audio' : playing ? 'Now Playing' : 'Tap to Play'}
          </span>
        </div>

        {/* Animated playback bars */}
        <div className="flex items-end gap-[2px] h-4 w-4 px-0.5" aria-hidden="true">
          {playing ? (
            <>
              <span className="w-[2.5px] h-full rounded-full bg-gold origin-bottom animate-eq-1" />
              <span className="w-[2.5px] h-full rounded-full bg-gold origin-bottom animate-eq-2" />
              <span className="w-[2.5px] h-full rounded-full bg-gold origin-bottom animate-eq-3" />
            </>
          ) : (
            <Music2 className="h-3.5 w-3.5 text-stone-light" />
          )}
        </div>

        <button
          type="button"
          onClick={toggleMute}
          className="rounded-full p-1 text-stone-muted hover:text-charcoal"
          aria-label={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
