'use client';

import * as React from 'react';
import { Sparkles, Palette, Music2, Wand2 } from 'lucide-react';
import { WhatsAppIcon } from '@/components/icons/WhatsAppIcon';
import { buildCustomBuildWhatsAppUrl } from '@/lib/whatsapp';

export function CustomBuildBanner({ className = '' }: { className?: string }) {
  return (
    <section className={`mx-auto max-w-7xl px-5 sm:px-8 ${className}`}>
      <div
        className="relative overflow-hidden rounded-[2rem] border border-[#E2BE74]/50 p-8 sm:p-12 shadow-[0_28px_72px_-20px_rgba(45,18,16,0.52)]"
        style={{
          background:
            'radial-gradient(circle at 82% 18%, rgba(212,172,94,0.34) 0%, rgba(82,24,28,0.98) 48%, #22090D 100%)',
        }}
      >
        <div className="pointer-events-none absolute -top-20 -right-20 h-64 w-64 rounded-full bg-[#DFBA73]/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-56 w-56 rounded-full bg-[#D99B8A]/12 blur-3xl" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C577]/55 bg-[#E6C577]/15 px-4 py-1 font-bn text-[11px] font-semibold text-[#F8E2A8] tracking-wide">
              <Sparkles className="h-3.5 w-3.5" /> কাস্টম ডিজাইন সার্ভিস · Bespoke Atelier
            </span>
            <h2 className="font-bn-serif text-3xl sm:text-4xl lg:text-[2.6rem] font-bold text-[#FFF6E4] leading-tight">
              একেবারে আপনার মতো করে কাস্টম নিমন্ত্রণপত্র তৈরি করাতে চান?
            </h2>
            <p className="font-bn text-sm sm:text-base text-[#F0DFC2]/90 max-w-2xl leading-relaxed">
              আমাদের তৈরি টেমপ্লেট ছাড়াও আপনার পছন্দের রঙ, কাস্টম কার্টুন/পেপার-কাট ইলাস্ট্রেশন,
              আলাদা অ্যানিমেশন, নিজস্ব গল্প ও মিউজিক দিয়ে আমরা আপনার অনুষ্ঠানের জন্য এক্সক্লুসিভ
              ডিজিটাল নিমন্ত্রণপত্র তৈরি করে দিই।
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-1 font-bn text-xs text-[#F2D99B]">
              <span className="inline-flex items-center gap-1.5">
                <Palette className="h-4 w-4 text-[#E6C577]" /> কাস্টম ইলাস্ট্রেশন
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Wand2 className="h-4 w-4 text-[#E6C577]" /> আলাদা অ্যানিমেশন সিন
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Music2 className="h-4 w-4 text-[#E6C577]" /> নিজস্ব গান ও ভয়েস
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-3">
            <a
              href={buildCustomBuildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Contact on WhatsApp for custom build"
              className="group inline-flex h-13 w-full sm:w-auto items-center justify-center gap-2.5 rounded-full bg-[#25D366] px-8 py-3.5 font-bn text-sm font-bold text-white shadow-[0_14px_32px_rgba(37,211,102,0.38)] hover:brightness-95 hover:scale-[1.02] transition-all"
            >
              <WhatsAppIcon className="h-5 w-5" />
              <span>WhatsApp-এ যোগাযোগ করুন</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
