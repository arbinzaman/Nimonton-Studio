'use client';

import * as React from 'react';
import {
  Volume2,
  VolumeX,
  Play,
  Pause,
  Loader2,
  Music2,
  RotateCcw,
  ExternalLink,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  buildYouTubeEmbedUrl,
  buildYouTubeWatchUrl,
  extractYouTubeVideoId,
} from '@/lib/youtubeMusic';
import type { MusicSettings, MusicTrack } from '@/types';

export interface FloatingMusicPlayerProps {
  track?: MusicTrack | null;
  settings: MusicSettings;
  autoStartTrigger?: number;
  variant?: 'floating' | 'inline';
  className?: string;
}

function sendYoutubeCommand(
  iframe: HTMLIFrameElement | null,
  func: string,
  args: unknown[] = []
) {
  if (!iframe?.contentWindow) return;
  iframe.contentWindow.postMessage(
    JSON.stringify({ event: 'command', func, args }),
    '*'
  );
}

export function FloatingMusicPlayer({
  track,
  settings,
  autoStartTrigger = 0,
  variant = 'floating',
  className,
}: FloatingMusicPlayerProps) {
  const audioRef = React.useRef<HTMLAudioElement | null>(null);
  const ytIframeRef = React.useRef<HTMLIFrameElement | null>(null);

  const youtubeId = React.useMemo(
    () => extractYouTubeVideoId(track?.audioUrl),
    [track?.audioUrl]
  );
  const isYoutube = Boolean(youtubeId);

  const [playing, setPlaying] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(false);
  const [muted, setMuted] = React.useState(false);
  const [volume, setVolume] = React.useState(settings.volume ?? 0.65);
  const [showTapPrompt, setShowTapPrompt] = React.useState(false);
  const [ytMounted, setYtMounted] = React.useState(false);
  const [ytAutoplayOnMount, setYtAutoplayOnMount] = React.useState(false);
  const lastTriggerRef = React.useRef(autoStartTrigger);

  // Reset playback cleanly when switching tracks (e.g. hero switcher or template modal)
  React.useEffect(() => {
    setPlaying(false);
    setLoading(false);
    setError(false);
    setShowTapPrompt(false);
    setYtMounted(false);
    setYtAutoplayOnMount(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [track?.audioUrl]);

  React.useEffect(() => {
    const nextVol = settings.volume ?? 0.65;
    setVolume(nextVol);
    if (audioRef.current) {
      audioRef.current.volume = muted ? 0 : nextVol;
    }
    if (ytIframeRef.current) {
      sendYoutubeCommand(ytIframeRef.current, 'setVolume', [
        Math.round((muted ? 0 : nextVol) * 100),
      ]);
    }
  }, [settings.volume, muted]);

  const tryPlay = React.useCallback(async () => {
    if (!track?.audioUrl) return;
    setError(false);

    if (youtubeId) {
      if (!ytMounted) {
        setLoading(true);
        setYtAutoplayOnMount(true);
        setYtMounted(true);
        setPlaying(true);
        setShowTapPrompt(false);
        return;
      }
      sendYoutubeCommand(ytIframeRef.current, 'playVideo');
      sendYoutubeCommand(ytIframeRef.current, muted ? 'mute' : 'unMute');
      sendYoutubeCommand(ytIframeRef.current, 'setVolume', [
        Math.round((muted ? 0 : volume) * 100),
      ]);
      setPlaying(true);
      setShowTapPrompt(false);
      return;
    }

    const el = audioRef.current;
    if (!el) return;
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
  }, [track?.audioUrl, youtubeId, ytMounted, muted, volume]);

  // Triggered when guest taps "Open Invitation" on the envelope/curtain/diary
  React.useEffect(() => {
    if (
      autoStartTrigger > lastTriggerRef.current &&
      autoStartTrigger > 0 &&
      settings.enabled &&
      settings.autoplay &&
      track?.audioUrl
    ) {
      lastTriggerRef.current = autoStartTrigger;
      void tryPlay();
    } else {
      lastTriggerRef.current = autoStartTrigger;
    }
  }, [autoStartTrigger, settings.enabled, settings.autoplay, track?.audioUrl, tryPlay]);

  if (!settings.enabled || !settings.showPlayer || !track?.audioUrl) {
    return null;
  }

  const togglePlay = async () => {
    if (youtubeId) {
      if (playing) {
        sendYoutubeCommand(ytIframeRef.current, 'pauseVideo');
        setPlaying(false);
      } else {
        await tryPlay();
      }
      return;
    }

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
    if (youtubeId) {
      sendYoutubeCommand(ytIframeRef.current, next ? 'mute' : 'unMute');
      if (!next) {
        sendYoutubeCommand(ytIframeRef.current, 'setVolume', [
          Math.round(volume * 100),
        ]);
      }
      return;
    }
    if (audioRef.current) {
      audioRef.current.volume = next ? 0 : volume;
    }
  };

  const handleYoutubeIframeLoad = () => {
    setLoading(false);
    sendYoutubeCommand(ytIframeRef.current, muted ? 'mute' : 'unMute');
    sendYoutubeCommand(ytIframeRef.current, 'setVolume', [
      Math.round((muted ? 0 : volume) * 100),
    ]);
    if (ytAutoplayOnMount) {
      sendYoutubeCommand(ytIframeRef.current, 'playVideo');
      setPlaying(true);
    }
  };

  const watchUrl = youtubeId ? buildYouTubeWatchUrl(youtubeId) : null;
  const isInline = variant === 'inline';

  return (
    <div
      className={cn(
        isInline
          ? 'relative z-20 flex w-full flex-col items-center gap-1.5'
          : 'fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2',
        className
      )}
    >
      {/* Audio source: YouTube hidden controllable iframe OR HTML5 MP3/WAV audio */}
      {isYoutube && ytMounted && youtubeId ? (
        <iframe
          ref={ytIframeRef}
          key={youtubeId}
          src={buildYouTubeEmbedUrl(youtubeId, ytAutoplayOnMount)}
          title={track.title}
          allow="autoplay; encrypted-media"
          onLoad={handleYoutubeIframeLoad}
          className="fixed -bottom-12 -left-12 h-px w-px opacity-0 pointer-events-none border-0"
          aria-hidden="true"
        />
      ) : !isYoutube ? (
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
      ) : null}

      {!isInline && showTapPrompt && !playing && !error && (
        <button
          type="button"
          onClick={() => void togglePlay()}
          className="rounded-full bg-charcoal text-cream px-4 py-1.5 text-[11px] font-bn tracking-wide shadow-editorial border border-gold/40 animate-pulse"
        >
          ট্যাপ করে বিয়ের গান চালান · Tap for Music
        </button>
      )}

      <div
        className={cn(
          'flex items-center gap-2 rounded-full border border-gold/45 bg-[#FFFDF8]/95 backdrop-blur-md shadow-editorial',
          isInline ? 'w-full max-w-[380px] pl-1.5 pr-3 py-1.5' : 'pl-2 pr-3.5 py-2 gap-2.5'
        )}
      >
        <button
          type="button"
          onClick={() => void togglePlay()}
          className={cn(
            'flex shrink-0 items-center justify-center rounded-full bg-[#4E1B16] text-[#F6D585] hover:bg-[#66231C] transition-colors',
            isInline ? 'h-8 w-8' : 'h-9 w-9'
          )}
          aria-label={playing ? 'Pause music' : 'Play music'}
        >
          {loading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : error ? (
            <RotateCcw className="h-3.5 w-3.5" />
          ) : playing ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="h-3.5 w-3.5 ml-0.5" />
          )}
        </button>

        <div className={cn('flex flex-col min-w-0 flex-1', !isInline && 'hidden sm:flex max-w-[175px]')}>
          <span className="font-bn text-[11.5px] font-semibold text-charcoal truncate leading-tight">
            {track.title}
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-stone-muted truncate">
            {isYoutube && (
              <span className="inline-flex items-center rounded bg-[#DC2626]/12 px-1 py-0 text-[9px] font-semibold text-[#B91C1C]">
                YouTube
              </span>
            )}
            <span className="truncate">
              {error ? 'Tap to retry' : playing ? 'Now Playing' : 'Tap to Play'}
            </span>
          </span>
        </div>

        {/* Animated playback bars */}
        <div className="flex items-end gap-[2px] h-3.5 w-4 px-0.5 shrink-0" aria-hidden="true">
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
          className="rounded-full p-1 text-stone-muted hover:text-charcoal shrink-0"
          aria-label={muted ? 'Unmute' : 'Mute'}
        >
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
        </button>

        {watchUrl && (
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full p-1 text-stone-muted hover:text-[#B91C1C] transition-colors shrink-0"
            title="Open soundtrack on YouTube"
            aria-label="Open soundtrack on YouTube"
          >
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </div>
  );
}
