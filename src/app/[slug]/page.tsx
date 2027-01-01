import { notFound } from 'next/navigation';
import { getDataInvitationUser } from '@/models/invitationDetail';
import InvitationPublic from '@/components/layout/dashboard-ui/InvitationPublic';
import type { Metadata } from 'next';
import { getInvitationView, invitationTitle } from '@/lib/invitation';
import { formatEventDate } from '@/lib/eventTime';
import { getGuestEventIds } from '@/lib/guests';
import { cache } from 'react';

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

const getCachedInvitation = cache(async (slug: string) => {
  return getDataInvitationUser(slug.toLowerCase());
});

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getCachedInvitation(slug);

  if (!data) {
    return {
      title: { absolute: 'Undangan tidak ditemukan' },
      description: 'Periksa lagi link undangan Anda.',
    };
  }

  const title = invitationTitle(data);
  const photo = data.invitationDataUser.galleryPhotos?.find(Boolean);
  const firstEvent = getInvitationView(data).events[0];
  const description = [
    `Anda diundang ke acara ${title}`,
    firstEvent && formatEventDate(firstEvent.startTime),
    firstEvent?.location,
  ].filter(Boolean).join(' · ');
  return {
    title: { absolute: `Undangan ${title}` },
    description,
    // Berisi nama, alamat, dan rekening pemiliknya: cukup lewat link, jangan muncul di Google
    robots: { index: false, follow: true },
    openGraph: { title: `Undangan ${title}`, description, images: photo ? [photo] : [] },
  };
}

export default async function InvitationPublicPage({ params, searchParams }: PageProps) {
  const { slug } = await params;

  if (!slug || slug.trim() === '') {
    notFound();
  }

  const data = await getCachedInvitation(slug);

  if (!data) {
    notFound();
  }

  // Link pribadi: tamu hanya melihat acara yang memang mengundangnya
  const { g } = await searchParams;
  const allowed = typeof g === 'string' && (data.invitationEvent?.length || 0) > 1 ? await getGuestEventIds(data.invitationId, g) : null;
  const events = allowed ? data.invitationEvent.filter((e) => allowed.includes(e.eventId)) : [];
  return <InvitationPublic data={events.length ? { ...data, invitationEvent: events } : data} />;
}
