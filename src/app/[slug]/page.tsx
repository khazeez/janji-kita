import { notFound } from 'next/navigation';
import { getDataInvitationUser } from '@/models/invitationDetail';
import InactiveInvitation from '@/components/invitation/InactiveInvitation';
import InvitationPublic from '@/components/layout/dashboard-ui/InvitationPublic';
import type { Metadata } from 'next';
import { getInvitationView, invitationTitle } from '@/lib/invitation';
import { formatEventDate } from '@/lib/eventTime';
import { getGuestEventIds, getInvitationRole } from '@/lib/guests';
import { invitationState } from '@/lib/invitationState';
import { previewVersion } from '@/lib/preview';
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
  // Undangan yang tidak aktif tidak membocorkan tanggal dan tempatnya
  if (invitationState(data) !== 'active') {
    return { title: { absolute: 'Undangan belum bisa dibuka' }, description: 'Undangan ini sedang tidak aktif.', robots: { index: false, follow: true } };
  }
  const images = [{ url: `/${data.invitationUrl}/pratinjau.jpg?v=${previewVersion(data)}`, width: 1200, height: 630, alt: `Undangan ${title}` }];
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
    openGraph: { title: `Undangan ${title}`, description, type: 'website', locale: 'id_ID', images },
    twitter: { card: 'summary_large_image', title: `Undangan ${title}`, description, images },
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

  const state = invitationState(data);
  if (state !== 'active') {
    const { role } = await getInvitationRole(data.invitationId);
    return <InactiveInvitation state={state} role={role} invitationId={data.invitationId} />;
  }

  // Link pribadi: tamu hanya melihat acara yang memang mengundangnya
  const { g } = await searchParams;
  const allowed = typeof g === 'string' && (data.invitationEvent?.length || 0) > 1 ? await getGuestEventIds(data.invitationId, g) : null;
  const events = allowed ? data.invitationEvent.filter((e) => allowed.includes(e.eventId)) : [];
  // Id akun pemiliknya tidak perlu diketahui tamu
  return <InvitationPublic data={{ ...data, userId: '', ...(events.length && { invitationEvent: events }) }} />;
}
