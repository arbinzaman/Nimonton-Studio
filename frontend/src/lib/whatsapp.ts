export const WHATSAPP_DISPLAY = '01704685098';
export const WHATSAPP_INTL = '8801704685098';
export const CARD_PRICE_BDT = 600;

export function buildPaymentWhatsAppUrl(opts: {
  invitationTitle?: string;
  invitationId?: string;
  userEmail?: string;
  slug?: string;
  paymentRef?: string;
}): string {
  const lines = [
    'আসসালামু আলাইকুম! আমি Nimonton Studio-তে একটি ডিজিটাল নিমন্ত্রণপত্রের পেমেন্ট করতে চাই।',
    `মূল্য: ৳${CARD_PRICE_BDT} টাকা (বিকাশ / নগদ / রকেট)`,
    opts.invitationTitle ? `কার্ডের নাম: ${opts.invitationTitle}` : '',
    opts.slug ? `লিংক স্লাগ: /i/${opts.slug}` : '',
    opts.invitationId ? `কার্ড আইডি: ${opts.invitationId}` : '',
    opts.userEmail ? `অ্যাকাউন্ট ইমেইল: ${opts.userEmail}` : '',
    opts.paymentRef ? `ট্রানজেকশন আইডি (TrxID): ${opts.paymentRef}` : '',
  ].filter(Boolean);

  return `https://wa.me/${WHATSAPP_INTL}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildCustomBuildWhatsAppUrl(occasion?: string): string {
  const text = occasion
    ? `আসসালামু আলাইকুম! আমি "${occasion}"-এর জন্য একটি কাস্টম ডিজিটাল নিমন্ত্রণপত্র তৈরি করাতে চাই।`
    : 'আসসালামু আলাইকুম! আমি আমার অনুষ্ঠানের জন্য একটি সম্পূর্ণ কাস্টম অ্যানিমেটেড ডিজিটাল নিমন্ত্রণপত্র তৈরি করাতে চাই। বিস্তারিত জানাবেন প্লিজ।';
  return `https://wa.me/${WHATSAPP_INTL}?text=${encodeURIComponent(text)}`;
}
