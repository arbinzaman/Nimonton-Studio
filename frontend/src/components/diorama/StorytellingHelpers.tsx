'use client';

import * as React from 'react';
import { CalendarPlus, ExternalLink } from 'lucide-react';
import { downloadEventIcs } from '@/lib/calendar';
import { useToast } from '@/components/feedback/ToastProvider';
import { toBengaliDigits } from '@/lib/utils';

type CountdownVariant = 'warm' | 'kraft' | 'crimson' | 'dark';

function computeTimeLeft(eventDate?: string | null, eventTime?: string | null) {
  const safeDate = eventDate && /^\d{4}-\d{2}-\d{2}$/.test(eventDate.trim()) ? eventDate.trim() : '2026-12-18';
  const safeTime = eventTime && /^\d{2}:\d{2}/.test(eventTime.trim()) ? eventTime.trim().slice(0, 5) : '18:30';
  const target = new Date(`${safeDate}T${safeTime}:00`).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const diff = Math.max(0, target - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function LiveCountdownBoxes({
  eventDate,
  eventTime,
  isBn,
  variant = 'warm',
  className = '',
}: {
  eventDate?: string | null;
  eventTime?: string | null;
  isBn: boolean;
  variant?: CountdownVariant;
  className?: string;
}) {
  const [timeLeft, setTimeLeft] = React.useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  } | null>(null);

  React.useEffect(() => {
    setTimeLeft(computeTimeLeft(eventDate, eventTime));
    const id = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(eventDate, eventTime));
    }, 1000);
    return () => window.clearInterval(id);
  }, [eventDate, eventTime]);

  const tileStyles: Record<CountdownVariant, { box: string; num: string; label: string }> = {
    warm: {
      box: 'bg-[#FFFDF8]/95 border-[#DFC79A] shadow-[0_8px_18px_-10px_rgba(78,27,22,0.28)]',
      num: 'text-[#4E1B16]',
      label: 'text-[#8C6843]',
    },
    kraft: {
      box: 'bg-[#FCF5E7]/95 border-[#C9AF82] shadow-[0_8px_18px_-10px_rgba(58,36,20,0.3)]',
      num: 'text-[#46291A]',
      label: 'text-[#7C5B3E]',
    },
    crimson: {
      box: 'bg-[#FFF9F0]/95 border-[#D49F96] shadow-[0_8px_20px_-10px_rgba(139,30,36,0.35)]',
      num: 'text-[#7E1F25]',
      label: 'text-[#9A574E]',
    },
    dark: {
      box: 'bg-white/10 border-[#E6C577]/45 backdrop-blur-sm shadow-lg',
      num: 'text-[#F8E2A8]',
      label: 'text-[#E9DAC2]/85',
    },
  };

  const styles = tileStyles[variant];
  const display = timeLeft ?? { days: 0, hours: 0, minutes: 0, seconds: 0 };

  const units = [
    { value: display.days, bn: 'দিন', en: 'Days' },
    { value: display.hours, bn: 'ঘণ্টা', en: 'Hrs' },
    { value: display.minutes, bn: 'মিনিট', en: 'Min' },
    { value: display.seconds, bn: 'সেকেন্ড', en: 'Sec' },
  ];

  return (
    <div className={`grid grid-cols-4 gap-2 w-full max-w-[296px] mx-auto ${className}`}>
      {units.map((unit) => {
        const padded = String(unit.value).padStart(2, '0');
        return (
          <div
            key={unit.en}
            className={`rounded-xl border px-2 py-2.5 text-center transition-transform ${styles.box}`}
          >
            <p className={`font-bn-serif text-xl sm:text-2xl font-bold leading-none tabular-nums ${styles.num}`}>
              {isBn ? toBengaliDigits(padded) : padded}
            </p>
            <p className={`mt-1 font-bengali text-[10px] font-semibold tracking-wide ${styles.label}`}>
              {isBn ? unit.bn : unit.en}
            </p>
          </div>
        );
      })}
    </div>
  );
}

export function CalendarAndMapActions({
  mapUrl,
  title,
  venue,
  address,
  eventDate,
  eventTime,
  isBn,
  tone = 'burgundy',
  className = '',
}: {
  mapUrl: string;
  title: string;
  venue: string;
  address?: string;
  eventDate?: string | null;
  eventTime?: string | null;
  isBn: boolean;
  tone?: 'burgundy' | 'kraft' | 'crimson' | 'gold';
  className?: string;
}) {
  const toast = useToast();

  const primaryClass =
    tone === 'kraft'
      ? 'bg-[#5A3924] text-[#FFF7E8] hover:bg-[#472C1A]'
      : tone === 'crimson'
        ? 'bg-[#7E1F25] text-[#FFF8F0] hover:bg-[#64161B]'
        : tone === 'gold'
          ? 'bg-gradient-to-r from-[#D8B454] to-[#B68D34] text-[#2C1C0E] hover:brightness-95'
          : 'bg-[#4E1B16] text-[#FFF7E8] hover:bg-[#3A130F]';

  const secondaryClass =
    tone === 'gold'
      ? 'border border-[#E6C577]/65 bg-white/10 text-[#FFF5DD] hover:bg-white/20'
      : 'border border-[#C9A86A]/75 bg-[#FFFDF8]/95 text-[#4E2A19] hover:bg-[#F5E9D3]';

  const handleCalendar = () => {
    downloadEventIcs({
      title,
      description: `${title} — ${venue}`,
      location: address ? `${venue}, ${address}` : venue,
      eventDate,
      eventTime,
    });
    toast.success(
      isBn ? 'ক্যালেন্ডার ফাইল ডাউনলোড হয়েছে!' : 'Calendar invite (.ics) downloaded!'
    );
  };

  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 ${className}`}>
      <a
        href={mapUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-bengali text-[11px] font-semibold shadow transition-all ${primaryClass}`}
      >
        <ExternalLink className="h-3.5 w-3.5" />
        <span>{isBn ? 'গুগল ম্যাপ' : 'View Map'}</span>
      </a>
      <button
        type="button"
        onClick={handleCalendar}
        className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-bengali text-[11px] font-semibold shadow-sm transition-all ${secondaryClass}`}
      >
        <CalendarPlus className="h-3.5 w-3.5" />
        <span>{isBn ? 'ক্যালেন্ডারে রাখুন' : 'Add to Calendar'}</span>
      </button>
    </div>
  );
}

/**
 * Splits a combined couple string (e.g. "আরবিন ও সুমাইয়া" or "Arbin & Sumaiya")
 * into individual partner names for storytelling personality cards.
 */
export function splitCoupleNames(coupleNames: string, isBn: boolean): [string, string] {
  const parts = coupleNames
    .split(/\s+(?:ও|এবং|&|and)\s+/i)
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    return [parts[0], parts[1]];
  }
  return isBn ? ['আরবিন', 'সুমাইয়া'] : ['Arbin', 'Sumaiya'];
}

/**
 * Permanently isolates wheel scrolling inside an invitation frame by attaching
 * a non-passive `wheel` listener to the stable outer `frameRef`.
 * Unconditionally calls `preventDefault()` + `stopPropagation()` so the outer
 * webpage NEVER scrolls — even when `scrollRef` hits bounds or mounts later
 * (e.g. after opening a cover). Normalized `deltaY` is forwarded smoothly to
 * `scrollRef.current`.
 */
export function useIsolateScrollContainer(
  frameRef: React.RefObject<HTMLDivElement | null>,
  scrollRef: React.RefObject<HTMLDivElement | null>,
  active = true,
  rebindKey?: unknown
) {
  React.useEffect(() => {
    const frameEl = frameRef.current;
    if (!frameEl || !active) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const scrollEl = scrollRef.current;
      if (!scrollEl) return;
      if (scrollEl.scrollHeight <= scrollEl.clientHeight + 1) return;

      const deltaMultiplier =
        e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? 300 : 1;
      const dy = e.deltaY * deltaMultiplier;
      scrollEl.scrollTop += dy;
    };

    frameEl.addEventListener('wheel', handleWheel, { passive: false });
    return () => frameEl.removeEventListener('wheel', handleWheel);
  }, [frameRef, scrollRef, active, rebindKey]);
}

/**
 * Attaches a non-passive wheel trap for discrete scene-by-scene diorama engines
 * so scrolling inside the frame advances scenes without scrolling the outer page.
 */
export function useDiscreteWheelTrap(
  ref: React.RefObject<HTMLDivElement | null>,
  onDelta: (dir: 1 | -1) => void,
  enabled = true
) {
  const lockRef = React.useRef(0);
  const callbackRef = React.useRef(onDelta);
  callbackRef.current = onDelta;

  React.useEffect(() => {
    const el = ref.current;
    if (!el || !enabled) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const now = Date.now();
      if (now - lockRef.current < 620 || Math.abs(e.deltaY) < 20) return;
      lockRef.current = now;
      callbackRef.current(e.deltaY > 0 ? 1 : -1);
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, [ref, enabled]);
}
