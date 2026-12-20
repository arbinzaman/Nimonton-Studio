'use client';

import * as React from 'react';
import { Calendar, Clock, MapPin, Phone, ExternalLink } from 'lucide-react';
import type {
  InvitationContent,
  InvitationDesign,
  LanguageMode,
  MediaItem,
} from '@/types';
import { InvitationMotif, CornerOrnament } from './motifs';

export interface InvitationRendererProps {
  content: InvitationContent;
  design: InvitationDesign;
  languageMode: LanguageMode;
  coverImageUrl?: string | null;
  galleryMedia?: MediaItem[];
  compact?: boolean;
  children?: React.ReactNode;
}

function getFontFamilyCss(fontName: string, isBengali = false): string {
  const map: Record<string, string> = {
    'Cormorant Garamond': 'var(--font-cormorant), Georgia, serif',
    'Playfair Display': 'var(--font-playfair), Georgia, serif',
    'Plus Jakarta Sans': 'var(--font-jakarta), system-ui, sans-serif',
    'Noto Serif Bengali': 'var(--font-noto-serif-bengali), var(--font-noto-bengali), serif',
    'Noto Sans Bengali': 'var(--font-noto-bengali), var(--font-hind-siliguri), sans-serif',
    'Hind Siliguri': 'var(--font-hind-siliguri), var(--font-noto-bengali), sans-serif',
  };
  return map[fontName] || (isBengali ? 'var(--font-noto-bengali), sans-serif' : 'var(--font-cormorant), serif');
}

export function InvitationRenderer({
  content,
  design,
  languageMode,
  coverImageUrl,
  galleryMedia = [],
  compact = false,
  children,
}: InvitationRendererProps) {
  const { palette, typography, alignment, showDecorativeMotifs, coverFocalPoint } = design;
  const showEn = languageMode === 'en' || languageMode === 'bilingual';
  const showBn = languageMode === 'bn' || languageMode === 'bilingual';

  const alignClass = alignment === 'left' ? 'text-left items-start' : 'text-center items-center';
  const headingEn = getFontFamilyCss(typography.headingFontEn);
  const bodyEn = getFontFamilyCss(typography.bodyFontEn);
  const headingBn = getFontFamilyCss(typography.headingFontBn, true);
  const bodyBn = getFontFamilyCss(typography.bodyFontBn, true);
  const scale = typography.scale || 1;

  const isArch = design.layoutVariant === 'royal-arch' || design.layoutVariant === 'floral-arch';

  return (
    <div
      className="w-full transition-colors duration-300 overflow-hidden rounded-[1.5rem] border shadow-editorial relative"
      style={{
        backgroundColor: palette.background,
        color: palette.text,
        borderColor: palette.border,
        fontFamily: showEn ? bodyEn : bodyBn,
        fontSize: `${Math.round(15 * scale)}px`,
      }}
    >
      {/* Decorative Corner Filigree */}
      {showDecorativeMotifs && !compact && (
        <>
          <CornerOrnament color={palette.accent} className="w-10 h-10 absolute top-3 left-3 pointer-events-none" />
          <CornerOrnament color={palette.accent} className="w-10 h-10 absolute top-3 right-3 rotate-90 pointer-events-none" />
        </>
      )}

      {/* Cover Photo Header */}
      {coverImageUrl && (
        <div
          className={
            isArch
              ? 'mx-auto mt-8 max-w-sm px-6'
              : 'w-full'
          }
        >
          <div
            className={`relative overflow-hidden ${
              isArch ? 'aspect-[4/5] rounded-t-full border-2' : 'aspect-[16/10]'
            }`}
            style={{ borderColor: palette.accent }}
          >
            <img
              src={coverImageUrl}
              alt={content.en.coupleNames || content.en.eventTitle}
              className="h-full w-full object-cover"
              style={{
                objectPosition: `${coverFocalPoint?.x ?? 50}% ${coverFocalPoint?.y ?? 50}%`,
                transform: `scale(${coverFocalPoint?.zoom ?? 1})`,
              }}
            />
          </div>
        </div>
      )}

      {/* Hero Content */}
      <div
        className={`flex flex-col ${alignClass} ${
          compact ? 'px-6 py-10 space-y-4' : 'px-7 sm:px-14 py-14 sm:py-20 space-y-6'
        }`}
      >
        {showDecorativeMotifs && (
          <InvitationMotif
            motif={design.motif}
            color={palette.accent}
            className={compact ? 'w-24 h-8' : 'w-44 h-12'}
          />
        )}

        <div className={`space-y-1.5 flex flex-col ${alignClass}`}>
          {showEn && content.en.eyebrow && (
            <p
              className="text-[11px] uppercase tracking-[0.28em] font-medium"
              style={{ color: palette.accent, fontFamily: bodyEn }}
            >
              {content.en.eyebrow}
            </p>
          )}
          {showBn && content.bn.eyebrow && (
            <p
              className="text-sm font-medium tracking-wide"
              style={{ color: palette.accent, fontFamily: bodyBn }}
            >
              {content.bn.eyebrow}
            </p>
          )}
        </div>

        {/* Event Title */}
        <div className={`space-y-1 flex flex-col ${alignClass}`}>
          {showEn && content.en.eventTitle && (
            <p
              className="text-xs uppercase tracking-[0.22em]"
              style={{ color: palette.muted, fontFamily: bodyEn }}
            >
              {content.en.eventTitle}
            </p>
          )}
          {showBn && content.bn.eventTitle && (
            <p
              className="text-base"
              style={{ color: palette.muted, fontFamily: bodyBn }}
            >
              {content.bn.eventTitle}
            </p>
          )}
        </div>

        {/* Couple / Honoree Names */}
        <div className={`space-y-2 py-2 flex flex-col ${alignClass}`}>
          {showEn && (
            <h1
              className={compact ? 'text-3xl sm:text-4xl font-medium leading-tight' : 'text-5xl sm:text-6xl font-medium leading-[1.08]'}
              style={{ fontFamily: headingEn, color: palette.text }}
            >
              {content.en.coupleNames}
            </h1>
          )}
          {showBn && (
            <h2
              className={compact ? 'text-2xl font-medium leading-snug' : 'text-3xl sm:text-4xl font-medium leading-snug'}
              style={{ fontFamily: headingBn, color: palette.text }}
            >
              {content.bn.coupleNames}
            </h2>
          )}
        </div>

        {/* Host Names */}
        <div className={`space-y-1 flex flex-col ${alignClass}`}>
          {showEn && content.en.hostNames && (
            <p className="text-xs tracking-wide" style={{ color: palette.muted, fontFamily: bodyEn }}>
              {content.en.hostNames}
            </p>
          )}
          {showBn && content.bn.hostNames && (
            <p className="text-sm" style={{ color: palette.muted, fontFamily: bodyBn }}>
              {content.bn.hostNames}
            </p>
          )}
        </div>

        {/* Divider */}
        <div className="w-20 h-px my-2" style={{ backgroundColor: palette.accent, opacity: 0.65 }} />

        {/* Message */}
        <div className={`max-w-xl space-y-3 flex flex-col ${alignClass}`}>
          {showEn && content.en.message && (
            <p className="leading-relaxed text-sm sm:text-base" style={{ color: palette.text, opacity: 0.9, fontFamily: bodyEn }}>
              {content.en.message}
            </p>
          )}
          {showBn && content.bn.message && (
            <p className="leading-relaxed text-sm sm:text-base" style={{ color: palette.text, opacity: 0.9, fontFamily: bodyBn }}>
              {content.bn.message}
            </p>
          )}
        </div>

        {/* Key Event Details Card */}
        <div
          className="w-full max-w-xl rounded-2xl border p-6 sm:p-8 mt-4 grid grid-cols-1 sm:grid-cols-2 gap-6 text-left"
          style={{
            backgroundColor: palette.surface,
            borderColor: palette.border,
          }}
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
              <Calendar className="h-3.5 w-3.5" />
              <span>Date &amp; Time</span>
            </div>
            {showEn && (
              <p className="text-sm font-medium" style={{ fontFamily: bodyEn }}>
                {content.en.dateLabel}
              </p>
            )}
            {showBn && (
              <p className="text-sm font-medium" style={{ fontFamily: bodyBn }}>
                {content.bn.dateLabel}
              </p>
            )}
            <div className="flex items-center gap-1.5 text-xs pt-1" style={{ color: palette.muted }}>
              <Clock className="h-3.5 w-3.5" />
              <span>
                {showEn ? content.en.timeLabel : content.bn.timeLabel}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em]" style={{ color: palette.accent }}>
              <MapPin className="h-3.5 w-3.5" />
              <span>Venue</span>
            </div>
            {showEn && (
              <>
                <p className="text-sm font-medium" style={{ fontFamily: bodyEn }}>
                  {content.en.venueName}
                </p>
                <p className="text-xs leading-relaxed" style={{ color: palette.muted, fontFamily: bodyEn }}>
                  {content.en.venueAddress}
                </p>
              </>
            )}
            {showBn && (
              <>
                <p className="text-sm font-medium" style={{ fontFamily: bodyBn }}>
                  {content.bn.venueName}
                </p>
                <p className="text-xs leading-relaxed" style={{ color: palette.muted, fontFamily: bodyBn }}>
                  {content.bn.venueAddress}
                </p>
              </>
            )}
            {design.showMap && content.googleMapsUrl && !compact && (
              <a
                href={content.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium underline underline-offset-4 pt-1"
                style={{ color: palette.accent }}
              >
                Open in Google Maps <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>

        {/* Event Schedule */}
        {!compact && design.showSchedule && content.schedule && content.schedule.length > 0 && (
          <div className="w-full max-w-xl pt-6 space-y-5">
            <div className={`flex flex-col ${alignClass}`}>
              <p className="text-[11px] uppercase tracking-[0.24em]" style={{ color: palette.accent }}>
                {showBn && !showEn ? 'অনুষ্ঠানসূচি' : 'Order of Events'}
              </p>
              {showBn && showEn && (
                <p className="text-xs mt-0.5" style={{ color: palette.muted, fontFamily: bodyBn }}>
                  অনুষ্ঠানসূচি
                </p>
              )}
            </div>

            <div className="space-y-3">
              {content.schedule.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border px-5 py-4 text-left"
                  style={{
                    backgroundColor: palette.surface,
                    borderColor: palette.border,
                  }}
                >
                  <div className="space-y-0.5">
                    {showEn && (
                      <p className="text-sm font-medium" style={{ fontFamily: bodyEn }}>
                        {item.titleEn}
                      </p>
                    )}
                    {showBn && (
                      <p className="text-sm" style={{ fontFamily: bodyBn, color: palette.muted }}>
                        {item.titleBn}
                      </p>
                    )}
                    {(item.venueEn || item.venueBn) && (
                      <p className="text-xs" style={{ color: palette.muted }}>
                        {showEn ? item.venueEn : item.venueBn}
                      </p>
                    )}
                  </div>
                  <div className="text-xs font-medium shrink-0" style={{ color: palette.accent }}>
                    {showEn ? item.timeEn : item.timeBn}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Custom Sections */}
        {!compact && content.customSections && content.customSections.length > 0 && (
          <div className="w-full max-w-xl pt-4 space-y-4">
            {content.customSections.map((sec) => (
              <div
                key={sec.id}
                className="rounded-xl border px-6 py-5 space-y-2"
                style={{ backgroundColor: palette.surface, borderColor: palette.border }}
              >
                {showEn && (
                  <h3 className="text-xs uppercase tracking-[0.22em] font-medium" style={{ color: palette.accent }}>
                    {sec.headingEn}
                  </h3>
                )}
                {showBn && (
                  <h4 className="text-sm font-medium" style={{ color: palette.accent, fontFamily: bodyBn }}>
                    {sec.headingBn}
                  </h4>
                )}
                {showEn && (
                  <p className="text-sm leading-relaxed" style={{ color: palette.muted, fontFamily: bodyEn }}>
                    {sec.bodyEn}
                  </p>
                )}
                {showBn && (
                  <p className="text-sm leading-relaxed" style={{ color: palette.muted, fontFamily: bodyBn }}>
                    {sec.bodyBn}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Gallery preview inside editor */}
        {!compact && design.showGallery && galleryMedia.length > 0 && !children && (
          <div className="w-full max-w-2xl pt-6 grid grid-cols-2 sm:grid-cols-3 gap-3">
            {galleryMedia.map((img) => (
              <div
                key={img.id}
                className="aspect-square overflow-hidden rounded-xl border"
                style={{ borderColor: palette.border }}
              >
                <img
                  src={img.url}
                  alt={img.captionEn || 'Gallery photo'}
                  className="h-full w-full object-cover"
                  style={{
                    objectPosition: `${img.focalPoint?.x ?? 50}% ${img.focalPoint?.y ?? 50}%`,
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {/* Extra interactive sections injected by public page (Countdown, Gallery Lightbox, RSVP, Share) */}
        {children}

        {/* Contact & Footer Note */}
        <div className="pt-8 space-y-2">
          {(content.contactPhone || content.en.contactInfo) && (
            <p className="inline-flex items-center gap-2 text-xs" style={{ color: palette.muted }}>
              <Phone className="h-3.5 w-3.5" style={{ color: palette.accent }} />
              {content.contactPhone || content.en.contactInfo}
            </p>
          )}
          {showEn && content.en.footerNote && (
            <p className="italic text-sm pt-2" style={{ fontFamily: headingEn, color: palette.muted }}>
              {content.en.footerNote}
            </p>
          )}
          {showBn && content.bn.footerNote && (
            <p className="text-sm" style={{ fontFamily: headingBn, color: palette.muted }}>
              {content.bn.footerNote}
            </p>
          )}
        </div>

        {showDecorativeMotifs && (
          <InvitationMotif
            motif={design.motif}
            color={palette.accent}
            className={compact ? 'w-20 h-6 opacity-70' : 'w-32 h-8 opacity-75'}
          />
        )}
      </div>
    </div>
  );
}
