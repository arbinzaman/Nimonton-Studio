'use client';

import * as React from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import type { InvitationDesign, LanguageMode, MediaItem } from '@/types';

export function PhotoGallery({
  media,
  palette,
  languageMode,
}: {
  media: MediaItem[];
  palette: InvitationDesign['palette'];
  languageMode: LanguageMode;
}) {
  const [activeIndex, setActiveIndex] = React.useState<number | null>(null);
  const gallery = media.filter((m) => m.role === 'gallery');

  if (gallery.length === 0) return null;

  const isBn = languageMode === 'bn';
  const active = activeIndex !== null ? gallery[activeIndex] : null;

  return (
    <div className="w-full max-w-2xl pt-8 space-y-4">
      <p
        className="text-[11px] uppercase tracking-[0.24em] text-center"
        style={{ color: palette.accent }}
      >
        {isBn ? 'স্মৃতির অ্যালবাম' : 'Photo Gallery'}
      </p>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {gallery.map((img, idx) => (
          <button
            key={img.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group aspect-square overflow-hidden rounded-2xl border focus:outline-none focus:ring-2"
            style={{ borderColor: palette.border }}
          >
            <img
              src={img.url}
              alt={img.captionEn || img.captionBn || 'Celebration memory'}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              style={{
                objectPosition: `${img.focalPoint?.x ?? 50}% ${img.focalPoint?.y ?? 50}%`,
              }}
            />
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      {active && activeIndex !== null && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-charcoal/90 backdrop-blur-sm p-4"
          onClick={() => setActiveIndex(null)}
        >
          <button
            type="button"
            onClick={() => setActiveIndex(null)}
            className="absolute top-5 right-5 h-10 w-10 rounded-full bg-cream/15 text-cream flex items-center justify-center hover:bg-cream/25"
            aria-label="Close lightbox"
          >
            <X className="h-5 w-5" />
          </button>

          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex - 1 + gallery.length) % gallery.length);
                }}
                className="absolute left-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-cream/15 text-cream flex items-center justify-center hover:bg-cream/25"
                aria-label="Previous image"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveIndex((activeIndex + 1) % gallery.length);
                }}
                className="absolute right-4 top-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-cream/15 text-cream flex items-center justify-center hover:bg-cream/25"
                aria-label="Next image"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div
            className="max-w-3xl max-h-[85vh] flex flex-col items-center gap-3"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={active.url}
              alt={active.captionEn || 'Gallery preview'}
              className="max-h-[75vh] max-w-full rounded-2xl object-contain shadow-editorial"
            />
            {(active.captionEn || active.captionBn) && (
              <p className="text-sm text-cream/90 text-center">
                {isBn ? active.captionBn || active.captionEn : active.captionEn || active.captionBn}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
