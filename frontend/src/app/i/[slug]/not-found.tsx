import Link from 'next/link';
import { MailX } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function InvitationNotFound() {
  return (
    <div className="min-h-screen bg-ivory-paper flex flex-col items-center justify-center p-6 text-center space-y-5">
      <div className="flex h-14 w-14 items-center justify-center rounded-full border border-gold/40 bg-gold-soft text-gold-deep">
        <MailX className="h-6 w-6" />
      </div>
      <h1 className="font-display text-4xl sm:text-5xl text-charcoal">Invitation Unavailable</h1>
      <p className="text-sm text-stone-muted max-w-md leading-relaxed">
        This invitation link may be private, still in draft mode, archived, or no longer available.
        Please contact the host for an updated link.
      </p>
      <p className="font-bn text-sm text-stone-muted">
        এই আমন্ত্রণপত্রটি বর্তমানে প্রকাশিত নয় অথবা লিংকটি পরিবর্তিত হয়েছে।
      </p>
      <Link href="/">
        <Button variant="outline">Visit Nimonton Studio</Button>
      </Link>
    </div>
  );
}
