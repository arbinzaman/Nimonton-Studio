import type { Metadata } from 'next';
import './globals.css';
import { QueryProvider } from '@/components/providers/QueryProvider';
import { AuthProvider } from '@/features/auth/AuthContext';
import { ToastProvider } from '@/components/feedback/ToastProvider';
import { FloatingWhatsAppButton } from '@/components/marketing/FloatingWhatsAppButton';
import { PortfolioDemoBar } from '@/components/demo/PortfolioDemoBar';

export const metadata: Metadata = {
  title: {
    default: 'Nimonton Studio — Luxury Digital Invitations',
    template: '%s · Nimonton Studio',
  },
  description:
    'Bespoke Bengali, English, and bilingual digital invitation studio with interactive 3D papercut envelopes, Three.js scenes, music, galleries, and guest RSVP tracking.',
};

const GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Hind+Siliguri:wght@400;500;600;700&family=Noto+Sans+Bengali:wght@400;500;600;700&family=Noto+Serif+Bengali:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={GOOGLE_FONTS_HREF} />
      </head>
      <body className="font-sans bg-ivory text-charcoal antialiased overflow-x-hidden">
        <QueryProvider>
          <AuthProvider>
            <ToastProvider>
              <PortfolioDemoBar />
              {children}
              <FloatingWhatsAppButton />
            </ToastProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
