export interface CalendarEventInput {
  title: string;
  description?: string;
  location?: string;
  eventDate?: string | null;
  eventTime?: string | null;
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

function toIcsUtc(date: Date): string {
  return (
    `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}` +
    `T${pad(date.getUTCHours())}${pad(date.getUTCMinutes())}${pad(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,');
}

function parseStartDate(eventDate?: string | null, eventTime?: string | null): Date {
  const safeDate = eventDate && /^\d{4}-\d{2}-\d{2}$/.test(eventDate.trim()) ? eventDate.trim() : '2026-12-18';
  const safeTime = eventTime && /^\d{2}:\d{2}/.test(eventTime.trim()) ? eventTime.trim().slice(0, 5) : '18:30';
  const parsed = new Date(`${safeDate}T${safeTime}:00`);
  if (Number.isNaN(parsed.getTime())) {
    return new Date('2026-12-18T18:30:00');
  }
  return parsed;
}

/**
 * Generates and downloads a standards-compliant `.ics` calendar file
 * so guests can save the invitation date directly to Google/Apple/Outlook Calendar.
 */
export function downloadEventIcs(input: CalendarEventInput): void {
  if (typeof window === 'undefined') return;

  const start = parseStartDate(input.eventDate, input.eventTime);
  const end = new Date(start.getTime() + 3 * 60 * 60 * 1000);
  const now = new Date();
  const uid = `nimonton-${start.getTime()}@nimonton.studio`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Nimonton Studio//Digital Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${toIcsUtc(now)}`,
    `DTSTART:${toIcsUtc(start)}`,
    `DTEND:${toIcsUtc(end)}`,
    `SUMMARY:${escapeIcsText(input.title || 'Nimonton Studio Invitation')}`,
    ...(input.description ? [`DESCRIPTION:${escapeIcsText(input.description)}`] : []),
    ...(input.location ? [`LOCATION:${escapeIcsText(input.location)}`] : []),
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([`${lines.join('\r\n')}\r\n`], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'nimonton-invitation.ics';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
