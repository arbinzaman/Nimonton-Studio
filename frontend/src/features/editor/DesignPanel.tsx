'use client';

import * as React from 'react';
import { AlignCenter, AlignLeft } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import type { InvitationDesign } from '@/types';

const PALETTE_PRESETS = [
  {
    name: 'Warm Ivory & Gold',
    palette: {
      background: '#FAF5EE',
      surface: '#FFFDF9',
      text: '#2B241E',
      muted: '#6E6256',
      accent: '#C5A059',
      secondary: '#C88D88',
      border: '#E6DAC6',
    },
  },
  {
    name: 'Sindoor Velvet',
    palette: {
      background: '#4A181B',
      surface: '#5C2226',
      text: '#FCF5E8',
      muted: '#E4D2BA',
      accent: '#DFBA73',
      secondary: '#C97B63',
      border: '#8E5F47',
    },
  },
  {
    name: 'Nocturne Obsidian',
    palette: {
      background: '#161513',
      surface: '#211F1C',
      text: '#F7F1E5',
      muted: '#C7BDAE',
      accent: '#D4B06A',
      secondary: '#9E8558',
      border: '#4A4032',
    },
  },
  {
    name: 'Holud Marigold',
    palette: {
      background: '#FFF6DC',
      surface: '#FFFCF2',
      text: '#472B08',
      muted: '#7B541B',
      accent: '#C47D12',
      secondary: '#B84B2A',
      border: '#EED28E',
    },
  },
  {
    name: 'Emerald Heirloom',
    palette: {
      background: '#1E332B',
      surface: '#263F35',
      text: '#F6F1E6',
      muted: '#CBD5CE',
      accent: '#D6B676',
      secondary: '#8CA397',
      border: '#486357',
    },
  },
  {
    name: 'Muted Rose',
    palette: {
      background: '#FBF3F1',
      surface: '#FFFCFB',
      text: '#362625',
      muted: '#7B5F5D',
      accent: '#B5726D',
      secondary: '#C9A27E',
      border: '#E9D5D2',
    },
  },
];

const MOTIFS = [
  { id: 'botanical', label: 'Botanical' },
  { id: 'alpona', label: 'Alpona Lotus' },
  { id: 'mughal-arch', label: 'Mughal Arch' },
  { id: 'marigold', label: 'Marigold' },
  { id: 'rings', label: 'Rings' },
  { id: 'starry', label: 'Celestial' },
  { id: 'geometric', label: 'Geometric' },
  { id: 'minimal-line', label: 'Minimal Line' },
];

const ENVELOPES: Array<{ id: InvitationDesign['envelopeStyle']; label: string }> = [
  { id: 'ivory', label: 'Ivory Silk' },
  { id: 'gold', label: 'Champagne Gold' },
  { id: 'crimson', label: 'Sindoor Crimson' },
  { id: 'emerald', label: 'Emerald Velvet' },
  { id: 'obsidian', label: 'Obsidian Black' },
  { id: 'blush', label: 'Muted Rose' },
  { id: 'marigold', label: 'Holud Marigold' },
  { id: 'slate', label: 'Midnight Slate' },
];

export function DesignPanel({
  design,
  onChange,
}: {
  design: InvitationDesign;
  onChange: (updater: (prev: InvitationDesign) => InvitationDesign) => void;
}) {
  return (
    <div className="space-y-6 pb-8">
      {/* Palette Presets */}
      <div className="space-y-2.5">
        <Label>Editorial Color Palettes</Label>
        <div className="grid grid-cols-2 gap-2">
          {PALETTE_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => onChange((d) => ({ ...d, palette: preset.palette }))}
              className="flex items-center gap-2 rounded-xl border border-sand bg-cream p-2 text-left hover:border-gold transition-colors"
            >
              <span
                className="h-6 w-6 rounded-full border shrink-0"
                style={{
                  backgroundColor: preset.palette.background,
                  borderColor: preset.palette.accent,
                  boxShadow: `inset 0 0 0 2px ${preset.palette.accent}`,
                }}
              />
              <span className="text-[11px] font-medium text-charcoal leading-tight">
                {preset.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Individual Color Pickers */}
      <div className="grid grid-cols-2 gap-3">
        {(
          [
            { key: 'background', label: 'Background' },
            { key: 'surface', label: 'Card Surface' },
            { key: 'text', label: 'Text Color' },
            { key: 'accent', label: 'Accent / Gold' },
          ] as const
        ).map((c) => (
          <div key={c.key} className="space-y-1">
            <Label className="text-[10px]">{c.label}</Label>
            <label className="flex items-center gap-2 rounded-xl border border-sand bg-cream px-2.5 h-9 cursor-pointer">
              <input
                type="color"
                value={design.palette[c.key]}
                onChange={(e) =>
                  onChange((d) => ({
                    ...d,
                    palette: { ...d.palette, [c.key]: e.target.value },
                  }))
                }
                className="h-5 w-5 rounded border-0 bg-transparent cursor-pointer"
              />
              <span className="text-[11px] font-mono text-stone-muted">
                {design.palette[c.key].toUpperCase()}
              </span>
            </label>
          </div>
        ))}
      </div>

      {/* Typography */}
      <div className="space-y-3 pt-4 border-t border-sand">
        <Label>Typography</Label>
        <div className="space-y-1.5">
          <span className="text-[11px] text-stone-muted">English Display Font</span>
          <select
            value={design.typography.headingFontEn}
            onChange={(e) =>
              onChange((d) => ({
                ...d,
                typography: { ...d.typography, headingFontEn: e.target.value },
              }))
            }
            className="h-10 w-full rounded-xl border border-sand-dark bg-cream px-3 text-xs"
          >
            <option value="Cormorant Garamond">Cormorant Garamond</option>
            <option value="Playfair Display">Playfair Display</option>
            <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] text-stone-muted">Bengali Display Font (বাংলা)</span>
          <select
            value={design.typography.headingFontBn}
            onChange={(e) =>
              onChange((d) => ({
                ...d,
                typography: { ...d.typography, headingFontBn: e.target.value },
              }))
            }
            className="h-10 w-full rounded-xl border border-sand-dark bg-cream px-3 text-xs"
          >
            <option value="Noto Serif Bengali">Noto Serif Bengali</option>
            <option value="Hind Siliguri">Hind Siliguri</option>
            <option value="Noto Sans Bengali">Noto Sans Bengali</option>
          </select>
        </div>

        <div className="space-y-2 pt-1">
          <div className="flex justify-between text-[11px] text-stone-muted">
            <span>Type Scale</span>
            <span>{Math.round((design.typography.scale || 1) * 100)}%</span>
          </div>
          <Slider
            value={[design.typography.scale || 1]}
            min={0.85}
            max={1.2}
            step={0.05}
            onValueChange={([scale]) =>
              onChange((d) => ({
                ...d,
                typography: { ...d.typography, scale: scale ?? 1 },
              }))
            }
          />
        </div>
      </div>

      {/* Alignment & Frame */}
      <div className="space-y-3 pt-4 border-t border-sand">
        <Label>Alignment &amp; Layout</Label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onChange((d) => ({ ...d, alignment: 'center' }))}
            className={`flex items-center justify-center gap-2 rounded-xl border py-2 text-xs ${
              design.alignment === 'center'
                ? 'bg-charcoal text-cream border-charcoal'
                : 'bg-cream text-stone-muted border-sand'
            }`}
          >
            <AlignCenter className="h-3.5 w-3.5" /> Center
          </button>
          <button
            type="button"
            onClick={() => onChange((d) => ({ ...d, alignment: 'left' }))}
            className={`flex items-center justify-center gap-2 rounded-xl border py-2 text-xs ${
              design.alignment === 'left'
                ? 'bg-charcoal text-cream border-charcoal'
                : 'bg-cream text-stone-muted border-sand'
            }`}
          >
            <AlignLeft className="h-3.5 w-3.5" /> Left
          </button>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] text-stone-muted">Decorative Motif</span>
          <select
            value={design.motif}
            onChange={(e) => onChange((d) => ({ ...d, motif: e.target.value }))}
            className="h-10 w-full rounded-xl border border-sand-dark bg-cream px-3 text-xs"
          >
            {MOTIFS.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] text-stone-muted">Envelope Wax-Seal Theme</span>
          <select
            value={design.envelopeStyle}
            onChange={(e) =>
              onChange((d) => ({
                ...d,
                envelopeStyle: e.target.value as InvitationDesign['envelopeStyle'],
              }))
            }
            className="h-10 w-full rounded-xl border border-sand-dark bg-cream px-3 text-xs"
          >
            {ENVELOPES.map((env) => (
              <option key={env.id} value={env.id}>
                {env.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Section Visibility Toggles */}
      <div className="space-y-3 pt-4 border-t border-sand">
        <Label>Public Page Sections</Label>
        {(
          [
            { key: 'showEnvelope', label: 'Envelope Opening Reveal' },
            { key: 'showDecorativeMotifs', label: 'Ornamental Motifs' },
            { key: 'showCountdown', label: 'Countdown Timer' },
            { key: 'showSchedule', label: 'Event Schedule' },
            { key: 'showGallery', label: 'Photo Gallery' },
            { key: 'showMap', label: 'Google Maps Link' },
            { key: 'showRsvp', label: 'Guest RSVP Form' },
          ] as const
        ).map((item) => (
          <div key={item.key} className="flex items-center justify-between py-1">
            <span className="text-xs text-charcoal">{item.label}</span>
            <Switch
              checked={design[item.key]}
              onCheckedChange={(checked) =>
                onChange((d) => ({ ...d, [item.key]: checked }))
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
}
