'use client';

import * as React from 'react';
import { CheckCircle2, Loader2, Minus, Plus } from 'lucide-react';
import { apiRequest, ApiError } from '@/lib/apiClient';
import type { AttendanceStatus, InvitationDesign, LanguageMode } from '@/types';

export function RsvpForm({
  slug,
  headingEn,
  headingBn,
  noteEn,
  noteBn,
  palette,
  languageMode,
}: {
  slug: string;
  headingEn: string;
  headingBn: string;
  noteEn: string;
  noteBn: string;
  palette: InvitationDesign['palette'];
  languageMode: LanguageMode;
}) {
  const isBn = languageMode === 'bn';
  const [guestName, setGuestName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [attendance, setAttendance] = React.useState<AttendanceStatus>('attending');
  const [guestCount, setGuestCount] = React.useState(1);
  const [message, setMessage] = React.useState('');
  const [website, setWebsite] = React.useState(''); // honeypot
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guestName.trim().length < 2) {
      setError(isBn ? 'অনুগ্রহ করে আপনার নাম লিখুন।' : 'Please enter your full name.');
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      await apiRequest(`/public/${encodeURIComponent(slug)}/rsvp`, {
        method: 'POST',
        body: {
          guestName: guestName.trim(),
          phone: phone.trim(),
          attendance,
          guestCount: attendance === 'not_attending' ? 1 : guestCount,
          message: message.trim(),
          website,
        },
        skipAuthCsrf: true,
      });
      setSubmitted(true);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Could not submit your response. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div
        className="w-full max-w-xl rounded-2xl border p-8 mt-8 text-center space-y-3"
        style={{ backgroundColor: palette.surface, borderColor: palette.accent }}
      >
        <CheckCircle2 className="h-10 w-10 mx-auto" style={{ color: palette.accent }} />
        <h3 className="font-display text-3xl font-medium" style={{ color: palette.text }}>
          {isBn ? 'আপনার উত্তরের জন্য ধন্যবাদ!' : 'Thank You for Responding!'}
        </h3>
        <p className="text-sm" style={{ color: palette.muted }}>
          {isBn
            ? 'আপনার উপস্থিতির তথ্য সফলভাবে সংরক্ষিত হয়েছে।'
            : 'Your RSVP has been gracefully received by the hosts.'}
        </p>
      </div>
    );
  }

  return (
    <div
      className="w-full max-w-xl rounded-2xl border p-6 sm:p-8 mt-8 text-left space-y-5"
      style={{ backgroundColor: palette.surface, borderColor: palette.border }}
    >
      <div className="text-center space-y-1">
        <p
          className="text-[11px] uppercase tracking-[0.24em] font-medium"
          style={{ color: palette.accent }}
        >
          {isBn ? headingBn || 'উপস্থিতি নিশ্চিত করুন' : headingEn || 'RSVP'}
        </p>
        {languageMode === 'bilingual' && headingBn && (
          <p className="font-bn text-sm" style={{ color: palette.muted }}>
            {headingBn}
          </p>
        )}
        <p className="text-xs pt-1" style={{ color: palette.muted }}>
          {isBn ? noteBn : noteEn}
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-crimson/30 bg-crimson-soft px-4 py-2.5 text-xs text-crimson">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Hidden Honeypot Anti-Spam Input */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />

        <div className="space-y-1.5">
          <label className="text-[11px] uppercase tracking-[0.14em]" style={{ color: palette.muted }}>
            {isBn ? 'আপনার নাম *' : 'Full Name *'}
          </label>
          <input
            required
            value={guestName}
            onChange={(e) => setGuestName(e.target.value)}
            placeholder={isBn ? 'আপনার নাম লিখুন' : 'Your name'}
            className="w-full h-11 rounded-xl border px-4 text-sm bg-transparent focus:outline-none"
            style={{ borderColor: palette.border, color: palette.text }}
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] uppercase tracking-[0.14em]" style={{ color: palette.muted }}>
            {isBn ? 'ফোন নম্বর (ঐচ্ছিক)' : 'Phone Number (Optional)'}
          </label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 1..."
            className="w-full h-11 rounded-xl border px-4 text-sm bg-transparent focus:outline-none"
            style={{ borderColor: palette.border, color: palette.text }}
          />
        </div>

        <div className="space-y-2">
          <label className="text-[11px] uppercase tracking-[0.14em]" style={{ color: palette.muted }}>
            {isBn ? 'আপনি কি উপস্থিত থাকবেন?' : 'Will You Attend?'}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                { id: 'attending', en: 'Attending', bn: 'উপস্থিত থাকব' },
                { id: 'maybe', en: 'Maybe', bn: 'হয়তো' },
                { id: 'not_attending', en: 'Decline', bn: 'পারছি না' },
              ] as const
            ).map((opt) => {
              const selected = attendance === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setAttendance(opt.id)}
                  className="rounded-xl border py-2.5 px-2 text-xs font-medium transition-all"
                  style={{
                    borderColor: selected ? palette.accent : palette.border,
                    backgroundColor: selected ? palette.accent : 'transparent',
                    color: selected ? palette.surface : palette.text,
                  }}
                >
                  {isBn ? opt.bn : opt.en}
                </button>
              );
            })}
          </div>
        </div>

        {attendance !== 'not_attending' && (
          <div className="flex items-center justify-between rounded-xl border px-4 py-3" style={{ borderColor: palette.border }}>
            <span className="text-xs" style={{ color: palette.muted }}>
              {isBn ? 'অতিথির সংখ্যা' : 'Number of Guests'}
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                className="h-7 w-7 rounded-full border flex items-center justify-center"
                style={{ borderColor: palette.border }}
                aria-label="Decrease guests"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="text-sm font-medium w-5 text-center">{guestCount}</span>
              <button
                type="button"
                onClick={() => setGuestCount((c) => Math.min(20, c + 1))}
                className="h-7 w-7 rounded-full border flex items-center justify-center"
                style={{ borderColor: palette.border }}
                aria-label="Increase guests"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="text-[11px] uppercase tracking-[0.14em]" style={{ color: palette.muted }}>
            {isBn ? 'শুভেচ্ছা বার্তা (ঐচ্ছিক)' : 'Blessings / Message (Optional)'}
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={3}
            placeholder={isBn ? 'আপনার শুভেচ্ছা লিখুন...' : 'Leave a warm note for the hosts...'}
            className="w-full rounded-xl border px-4 py-3 text-sm bg-transparent focus:outline-none resize-none"
            style={{ borderColor: palette.border, color: palette.text }}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full h-12 rounded-full font-medium text-sm tracking-wide flex items-center justify-center gap-2 transition-opacity hover:opacity-90 disabled:opacity-50"
          style={{
            backgroundColor: palette.accent,
            color: palette.background,
          }}
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {isBn ? 'উত্তর পাঠান' : 'Send RSVP Response'}
        </button>
      </form>
    </div>
  );
}
