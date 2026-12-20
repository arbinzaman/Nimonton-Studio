'use client';

import * as React from 'react';
import { toBengaliDigits } from '@/lib/utils';
import type { InvitationDesign, LanguageMode } from '@/types';

export function CountdownTimer({
  eventDate,
  eventTime,
  palette,
  languageMode,
}: {
  eventDate?: string | null;
  eventTime?: string | null;
  palette: InvitationDesign['palette'];
  languageMode: LanguageMode;
}) {
  const [now, setNow] = React.useState<number | null>(null);

  React.useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!eventDate || now === null) return null;

  const targetIso = eventTime ? `${eventDate}T${eventTime}:00` : `${eventDate}T18:00:00`;
  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs)) return null;

  const diff = Math.max(0, targetMs - now);
  const isPast = targetMs <= now;

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  const isBn = languageMode === 'bn';
  const fmt = (n: number) => {
    const padded = String(n).padStart(2, '0');
    return isBn ? toBengaliDigits(padded) : padded;
  };

  if (isPast) {
    return (
      <div
        className="w-full max-w-xl rounded-2xl border p-6 text-center mt-4"
        style={{ backgroundColor: palette.surface, borderColor: palette.border }}
      >
        <p className="font-display text-xl" style={{ color: palette.accent }}>
          {isBn ? 'শুভ মুহূর্তটি এসে গেছে!' : 'The celebration has arrived!'}
        </p>
      </div>
    );
  }

  const units = [
    { value: fmt(days), label: isBn ? 'দিন' : 'Days' },
    { value: fmt(hours), label: isBn ? 'ঘণ্টা' : 'Hours' },
    { value: fmt(minutes), label: isBn ? 'মিনিট' : 'Minutes' },
    { value: fmt(seconds), label: isBn ? 'সেকেন্ড' : 'Seconds' },
  ];

  return (
    <div className="w-full max-w-xl pt-6 space-y-3">
      <p
        className="text-[11px] uppercase tracking-[0.24em] text-center"
        style={{ color: palette.accent }}
      >
        {isBn ? 'শুভ মুহূর্তের অপেক্ষা' : 'Counting Down To The Moment'}
      </p>
      <div className="grid grid-cols-4 gap-2.5 sm:gap-4">
        {units.map((u) => (
          <div
            key={u.label}
            className="rounded-2xl border py-4 px-2 text-center"
            style={{ backgroundColor: palette.surface, borderColor: palette.border }}
          >
            <p className="font-display text-3xl sm:text-4xl font-medium" style={{ color: palette.text }}>
              {u.value}
            </p>
            <p
              className="text-[10px] uppercase tracking-[0.16em] mt-1"
              style={{ color: palette.muted }}
            >
              {u.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
