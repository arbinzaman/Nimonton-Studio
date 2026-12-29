import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PublicInvitationExperience } from '@/features/public-invitation/PublicInvitationExperience';
import { DemoPublicInvitationResolver } from '@/features/public-invitation/DemoPublicInvitationResolver';
import { getDemoSeedInvitationBySlug, IS_DEMO_MODE } from '@/lib/demoSeed';
import type { Invitation } from '@/types';

export const dynamic = 'force-dynamic';

const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1'
).replace(/\/+$/, '');

async function fetchPublicInvitation(slug: string): Promise<Invitation | null> {
  if (IS_DEMO_MODE) {
    return getDemoSeedInvitationBySlug(slug);
  }
  try {
    const res = await fetch(`${API_BASE}/public/${encodeURIComponent(slug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data ?? null) as Invitation | null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const invitation = await fetchPublicInvitation(slug);
  if (!invitation) {
    return {
      title: IS_DEMO_MODE ? 'Demo Invitation' : 'Invitation Unavailable',
    };
  }

  const displayTitle =
    invitation.languageMode === 'bn'
      ? `${invitation.content.bn.coupleNames} — ${invitation.content.bn.eventTitle}`
      : `${invitation.content.en.coupleNames} — ${invitation.content.en.eventTitle}`;

  const description =
    invitation.languageMode === 'bn'
      ? invitation.content.bn.message
      : invitation.content.en.message;

  return {
    title: displayTitle,
    description: description.slice(0, 160),
    openGraph: {
      title: displayTitle,
      description: description.slice(0, 160),
      type: 'website',
      images: invitation.coverImageUrl ? [{ url: invitation.coverImageUrl }] : undefined,
    },
    twitter: {
      card: invitation.coverImageUrl ? 'summary_large_image' : 'summary',
      title: displayTitle,
      description: description.slice(0, 160),
      images: invitation.coverImageUrl ? [invitation.coverImageUrl] : undefined,
    },
  };
}

export default async function PublicInvitationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const invitation = await fetchPublicInvitation(slug);

  if (IS_DEMO_MODE) {
    return (
      <DemoPublicInvitationResolver slug={slug} serverInvitation={invitation} />
    );
  }

  if (!invitation) {
    notFound();
  }

  return <PublicInvitationExperience invitation={invitation} />;
}
