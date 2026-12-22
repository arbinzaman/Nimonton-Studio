'use client';

import * as React from 'react';
import { MessageCircle, Sparkles, Palette, Music2, Wand2 } from 'lucide-react';
import { WHATSAPP_DISPLAY, buildCustomBuildWhatsAppUrl } from '@/lib/whatsapp';

export function CustomBuildBanner({ className = '' }: { className?: string }) {
  return (
    <section className={`mx-auto max-w-7xl px-5 sm:px-8 ${className}`}>
      <div
        className="relative overflow-hidden rounded-[2rem] border border-[#DFBA73]/45 p-8 sm:p-12 shadow-[0_24px_60px_-20px_rgba(45,18,16,0.45)]"
        style={{
          background:
            'radial-gradient(circle at 85% 20%, rgba(212,172,94,0.26) 0%, rgba(78,25,27,0.98) 52%, #2F0F12 100%)',
        }}
      >
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6C577]/50 bg-[#E6C577]/15 px-3.5 py-1 font-bn text-[11px] font-semibold text-[#F8E2A8]">
              <Sparkles className="h-3.5 w-3.5" /> কাস্টম ডিজাইন সার্ভিস · Custom Build
            </span>
            <h2 className="font-bn-serif text-3xl sm:text-4xl font-bold text-[#FFF6E4] leading-tight">
              একেবারে আপনার মতো করে কাস্টম নিমন্ত্রণপত্র তৈরি করাতে চান?
            </h2>
            <p className="font-bn text-sm sm:text-base text-[#F0DFC2]/90 max-w-2xl leading-relaxed">
              আমাদের তৈরি টেমপ্লেট ছাড়াও আপনার পছন্দের রঙ, কাস্টম কার্টুন/পেপার-কাট ইলাস্ট্রেশন,
              আলাদা অ্যানিমেশন, নিজস্ব গল্প ও মিউজিক দিয়ে আমরা আপনার অনুষ্ঠানের জন্য এক্সক্লুসিভ
              ডিজিটাল নিমন্ত্রণপত্র তৈরি করে দিই।
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-1 font-bn text-xs text-[#EED59B]">
              <span className="inline-flex items-center gap-1.5">
                <Palette className="h-4 w-4" /> কাস্টম ইলাস্ট্রেশন
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Wand2 className="h-4 w-4" /> আলাদা অ্যানিমেশন সিন
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Music2 className="h-4 w-4" /> নিজস্ব গান ও ভয়েস
              </span>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end gap-3">
            <a
              href={buildCustomBuildWhatsAppUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#25D366] px-7 font-bn text-sm font-bold text-white shadow-[0_12px_28px_rgba(37,211,102,0.35)] hover:brightness-95 transition-all"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp-এ যোগাযোগ করুন
            </a>
            <p className="font-bn text-xs text-[#F2DFB6]/90">
              সরাসরি WhatsApp: <strong className="tracking-wider">{WHATSAPP_DISPLAY}</strong>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
