'use client';

import * as React from 'react';
import { Plus, Trash2, Languages } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import type { InvitationContent, LanguageMode, LocalizedContentBlock } from '@/types';

interface EditorDraftFields {
  title: string;
  slug: string;
  languageMode: LanguageMode;
  eventDate: string;
  eventTime: string;
  content: InvitationContent;
}

export function ContentPanel({
  draft,
  onChange,
}: {
  draft: EditorDraftFields;
  onChange: (updater: (prev: EditorDraftFields) => EditorDraftFields) => void;
}) {
  const [editLang, setEditLang] = React.useState<'en' | 'bn'>(
    draft.languageMode === 'bn' ? 'bn' : 'en'
  );

  React.useEffect(() => {
    if (draft.languageMode === 'bn') setEditLang('bn');
    if (draft.languageMode === 'en') setEditLang('en');
  }, [draft.languageMode]);

  const updateLocalized = (
    lang: 'en' | 'bn',
    field: keyof LocalizedContentBlock,
    value: string
  ) => {
    onChange((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        [lang]: { ...prev.content[lang], [field]: value },
      },
    }));
  };

  const block = draft.content[editLang];
  const isBn = editLang === 'bn';

  const addScheduleItem = () => {
    onChange((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        schedule: [
          ...prev.content.schedule,
          {
            id: `sch-${Date.now()}`,
            timeEn: '7:00 PM',
            timeBn: 'সন্ধ্যা ৭:০০',
            titleEn: 'New Program',
            titleBn: 'নতুন পর্ব',
            venueEn: '',
            venueBn: '',
          },
        ],
      },
    }));
  };

  const addCustomSection = () => {
    onChange((prev) => ({
      ...prev,
      content: {
        ...prev.content,
        customSections: [
          ...prev.content.customSections,
          {
            id: `sec-${Date.now()}`,
            headingEn: 'Additional Note',
            headingBn: 'অতিরিক্ত তথ্য',
            bodyEn: 'Add dress code, parking, or gift details here.',
            bodyBn: 'পোশাক বা অন্যান্য নির্দেশনা এখানে লিখুন।',
          },
        ],
      },
    }));
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Core Metadata */}
      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label>Dashboard Title</Label>
          <Input
            value={draft.title}
            onChange={(e) => onChange((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Arbin & Sumaiya Wedding"
          />
        </div>

        <div className="space-y-1.5">
          <Label>Public URL Slug</Label>
          <div className="flex items-center rounded-xl border border-sand-dark bg-cream overflow-hidden">
            <span className="px-3 text-xs text-stone-muted bg-beige h-11 flex items-center border-r border-sand">
              /i/
            </span>
            <input
              value={draft.slug}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                }))
              }
              className="flex-1 h-11 px-3 text-sm bg-transparent focus:outline-none"
              placeholder="arbin-and-sumaiya"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label>Event Date</Label>
            <Input
              type="date"
              value={draft.eventDate || ''}
              onChange={(e) => onChange((p) => ({ ...p, eventDate: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Event Time</Label>
            <Input
              type="time"
              value={draft.eventTime || ''}
              onChange={(e) => onChange((p) => ({ ...p, eventTime: e.target.value }))}
            />
          </div>
        </div>
      </div>

      {/* Language Mode Selector */}
      <div className="rounded-xl border border-sand bg-beige/50 p-3.5 space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-charcoal">
          <Languages className="h-3.5 w-3.5 text-gold-deep" />
          Language Mode
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {([
            { id: 'bilingual', label: 'Both' },
            { id: 'bn', label: 'বাংলা' },
            { id: 'en', label: 'English' },
          ] as const).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onChange((p) => ({ ...p, languageMode: m.id }))}
              className={`rounded-lg py-2 text-xs font-medium transition-colors border ${
                draft.languageMode === m.id
                  ? 'bg-charcoal text-cream border-charcoal'
                  : 'bg-cream text-stone-muted border-sand hover:border-gold'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {draft.languageMode === 'bilingual' && (
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[11px] text-stone-muted">Editing text for:</span>
            <div className="inline-flex rounded-full bg-cream border border-sand p-0.5">
              <button
                type="button"
                onClick={() => setEditLang('en')}
                className={`rounded-full px-3 py-0.5 text-[11px] font-medium ${
                  editLang === 'en' ? 'bg-gold text-cream' : 'text-stone-muted'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setEditLang('bn')}
                className={`rounded-full px-3 py-0.5 text-[11px] font-bn font-medium ${
                  editLang === 'bn' ? 'bg-gold text-cream' : 'text-stone-muted'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Localized Fields */}
      <div className={`space-y-4 ${isBn ? 'font-bn' : ''}`}>
        <div className="space-y-1.5">
          <Label>Eyebrow / Greeting ({isBn ? 'বাংলা' : 'EN'})</Label>
          <Input
            value={block.eyebrow}
            onChange={(e) => updateLocalized(editLang, 'eyebrow', e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Event Title ({isBn ? 'বাংলা' : 'EN'})</Label>
          <Input
            value={block.eventTitle}
            onChange={(e) => updateLocalized(editLang, 'eventTitle', e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Couple / Honoree Names ({isBn ? 'বাংলা' : 'EN'})</Label>
          <Input
            value={block.coupleNames}
            onChange={(e) => updateLocalized(editLang, 'coupleNames', e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Host Names ({isBn ? 'বাংলা' : 'EN'})</Label>
          <Input
            value={block.hostNames}
            onChange={(e) => updateLocalized(editLang, 'hostNames', e.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Invitation Message ({isBn ? 'বাংলা' : 'EN'})</Label>
          <Textarea
            value={block.message}
            onChange={(e) => updateLocalized(editLang, 'message', e.target.value)}
            rows={4}
          />
        </div>
        <div className="grid grid-cols-1 gap-3">
          <div className="space-y-1.5">
            <Label>Displayed Date Label ({isBn ? 'বাংলা' : 'EN'})</Label>
            <Input
              value={block.dateLabel}
              onChange={(e) => updateLocalized(editLang, 'dateLabel', e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Displayed Time Label ({isBn ? 'বাংলা' : 'EN'})</Label>
            <Input
              value={block.timeLabel}
              onChange={(e) => updateLocalized(editLang, 'timeLabel', e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Venue Name ({isBn ? 'বাংলা' : 'EN'})</Label>
            <Input
              value={block.venueName}
              onChange={(e) => updateLocalized(editLang, 'venueName', e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Venue Address ({isBn ? 'বাংলা' : 'EN'})</Label>
            <Textarea
              value={block.venueAddress}
              onChange={(e) => updateLocalized(editLang, 'venueAddress', e.target.value)}
              rows={2}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Closing / Footer Note ({isBn ? 'বাংলা' : 'EN'})</Label>
          <Input
            value={block.footerNote}
            onChange={(e) => updateLocalized(editLang, 'footerNote', e.target.value)}
          />
        </div>
      </div>

      {/* Shared Contact & Maps */}
      <div className="space-y-3 pt-4 border-t border-sand">
        <Label>Venue Map &amp; Contact</Label>
        <Input
          placeholder="Google Maps link (https://maps.google.com/...)"
          value={draft.content.googleMapsUrl}
          onChange={(e) =>
            onChange((p) => ({
              ...p,
              content: { ...p.content, googleMapsUrl: e.target.value },
            }))
          }
        />
        <Input
          placeholder="Contact phone (+880 1...)"
          value={draft.content.contactPhone}
          onChange={(e) =>
            onChange((p) => ({
              ...p,
              content: { ...p.content, contactPhone: e.target.value },
            }))
          }
        />
      </div>

      {/* Event Schedule */}
      <div className="space-y-3 pt-4 border-t border-sand">
        <div className="flex items-center justify-between">
          <Label>Event Schedule</Label>
          <Button variant="outline" size="sm" onClick={addScheduleItem}>
            <Plus className="h-3.5 w-3.5" /> Add
          </Button>
        </div>
        {draft.content.schedule.map((item, idx) => (
          <div key={item.id} className="rounded-xl border border-sand bg-beige/35 p-3 space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-medium text-stone-muted">Item {idx + 1}</span>
              <button
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    content: {
                      ...p.content,
                      schedule: p.content.schedule.filter((s) => s.id !== item.id),
                    },
                  }))
                }
                className="text-crimson hover:opacity-80"
                aria-label="Remove schedule item"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <Input
              placeholder={isBn ? 'শিরোনাম (বাংলা)' : 'Event Title (EN)'}
              value={isBn ? item.titleBn : item.titleEn}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  content: {
                    ...p.content,
                    schedule: p.content.schedule.map((s) =>
                      s.id === item.id
                        ? { ...s, [isBn ? 'titleBn' : 'titleEn']: e.target.value }
                        : s
                    ),
                  },
                }))
              }
              className="h-9 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <Input
                placeholder={isBn ? 'সময় (বাংলা)' : 'Time (EN)'}
                value={isBn ? item.timeBn : item.timeEn}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    content: {
                      ...p.content,
                      schedule: p.content.schedule.map((s) =>
                        s.id === item.id
                          ? { ...s, [isBn ? 'timeBn' : 'timeEn']: e.target.value }
                          : s
                      ),
                    },
                  }))
                }
                className="h-9 text-xs"
              />
              <Input
                placeholder={isBn ? 'স্থান (ঐচ্ছিক)' : 'Venue (optional)'}
                value={(isBn ? item.venueBn : item.venueEn) || ''}
                onChange={(e) =>
                  onChange((p) => ({
                    ...p,
                    content: {
                      ...p.content,
                      schedule: p.content.schedule.map((s) =>
                        s.id === item.id
                          ? { ...s, [isBn ? 'venueBn' : 'venueEn']: e.target.value }
                          : s
                      ),
                    },
                  }))
                }
                className="h-9 text-xs"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Custom Sections */}
      <div className="space-y-3 pt-4 border-t border-sand">
        <div className="flex items-center justify-between">
          <Label>Custom Sections</Label>
          <Button variant="outline" size="sm" onClick={addCustomSection}>
            <Plus className="h-3.5 w-3.5" /> Add
          </Button>
        </div>
        {draft.content.customSections.map((sec) => (
          <div key={sec.id} className="rounded-xl border border-sand bg-beige/35 p-3 space-y-2">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    content: {
                      ...p.content,
                      customSections: p.content.customSections.filter((s) => s.id !== sec.id),
                    },
                  }))
                }
                className="text-crimson"
                aria-label="Remove section"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
            <Input
              placeholder={isBn ? 'শিরোনাম (বাংলা)' : 'Section Heading (EN)'}
              value={isBn ? sec.headingBn : sec.headingEn}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  content: {
                    ...p.content,
                    customSections: p.content.customSections.map((s) =>
                      s.id === sec.id
                        ? { ...s, [isBn ? 'headingBn' : 'headingEn']: e.target.value }
                        : s
                    ),
                  },
                }))
              }
              className="h-9 text-xs"
            />
            <Textarea
              placeholder={isBn ? 'বিস্তারিত (বাংলা)' : 'Section Body (EN)'}
              value={isBn ? sec.bodyBn : sec.bodyEn}
              onChange={(e) =>
                onChange((p) => ({
                  ...p,
                  content: {
                    ...p.content,
                    customSections: p.content.customSections.map((s) =>
                      s.id === sec.id
                        ? { ...s, [isBn ? 'bodyBn' : 'bodyEn']: e.target.value }
                        : s
                    ),
                  },
                }))
              }
              className="text-xs min-h-[70px]"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
