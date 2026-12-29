'use client';

import * as React from 'react';
import Link from 'next/link';
import { PublicInvitationExperience } from './PublicInvitationExperience';
import { getDemoInvitationBySlugClient } from '@/lib/demoStore';
import { Button } from '@/components/ui/button';
import type { Invitation } from '@/types';

/**
 * Resolves live edits & visitor-created slugs from localStorage in Demo Mode,
 * falling back cleanly to the SSR seeded invitation.
 */
export function DemoPublicInvitationResolver({
  slug,
  serverInvitation,
}: {
  slug: string;
  serverInvitation: Invitation | null;
}) {
  const [resolved, setResolved] = React.useState<Invitation | null>(serverInvitation);
  const [checked, setChecked] = React.useState(Boolean(serverInvitation));

  React.useEffect(() => {
    const clientMatch = getDemoInvitationBySlugClient(slug);
    if (clientMatch) {
      setResolved(clientMatch);
    }
    setChecked(true);
  }, [slug]);

  if (!resolved) {
    if (!checked) {
      return (
        <div className="min-h-[100dvh] flex items-center justify-center bg-[#ECE3D4] text-[#5E241C] font-bn text-sm">
          নিমন্ত্রণপত্র লোড হচ্ছে...
        </div>
      );
    }
    return (
      <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-[#FAF5E9] px-6 text-center space-y-4">
        <h1 className="font-bn-serif text-3xl font-bold text-[#4E1B16]">
          ডেমো কার্ডটি পাওয়া যায়নি
        </h1>
        <p className="font-bn text-sm text-[#6B5441] max-w-md">
          এই লিংকটি এখনও পাবলিশ করা হয়নি। নিচের বাটনে ক্লিক করে আমাদের লাইভ ডেমো আমন্ত্রণপত্রটি দেখুন!
        </p>
        <div className="flex flex-wrap gap-3 justify-center">
          <Link href="/i/puran-dhakar-goli">
            <Button variant="gold">পুরান ঢাকার গলি (লাইভ)</Button>
          </Link>
          <Link href="/dashboard">
            <Button variant="outline">ডেমো ড্যাশবোর্ড</Button>
          </Link>
        </div>
      </div>
    );
  }

  return <PublicInvitationExperience invitation={resolved} />;
}
