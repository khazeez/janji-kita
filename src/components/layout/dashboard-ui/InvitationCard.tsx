'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { Copy, ExternalLink, Loader2, Pencil, Users, Zap } from 'lucide-react';
import ThemeCover from '@/components/catalogue/ThemeCover';
import { useGuests } from '@/hooks/useData';
import { CATEGORY_INFO, toCategory } from '@/lib/eventCategory';
import { formatEventDate, formatEventTime } from '@/lib/eventTime';
import { invitationTitle } from '@/lib/invitation';
import { invitationState } from '@/lib/invitationState';
import { activeTier, PACKAGES } from '@/lib/packages';
import type { AllInvitationData } from '@/types/interface';

const STATES = {
  active: { label: 'Aktif', style: 'text-green-400' },
  draft: { label: 'Belum aktif', style: 'text-yellow-300' },
  expired: { label: 'Kadaluarsa', style: 'text-gray-300' },
};

function daysUntil(date: Date) {
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(date) - midnight(new Date())) / 86400000);
  if (days === 0) return 'Hari ini';
  if (days === 1) return 'Besok';
  return days > 1 ? `${days} hari lagi` : 'Sudah lewat';
}

const actionStyle =
  'flex min-h-12 w-12 flex-shrink-0 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-medium sm:w-14 text-gray-300 transition-colors hover:bg-white/10 hover:text-white';
const mainStyle = 'flex min-h-11 flex-1 items-center justify-center gap-2 whitespace-nowrap px-2 text-sm font-semibold transition-colors';

function GuestSummary({ invitationId }: { invitationId: string }) {
  const { data: guests } = useGuests(invitationId);
  const invited = guests?.filter((g) => !g.isWalkIn) || [];
  if (!invited.length) return null;
  const coming = invited.reduce((sum, g) => sum + (g.rsvpStatus === 'ATTENDING' ? g.rsvpPax || 0 : 0), 0);
  return <span className='text-sm text-gray-300'>{invited.length} tamu, {coming} orang hadir</span>;
}

export default function InvitationCard({ invitation, activating, onActivate }: {
  invitation: AllInvitationData;
  activating: boolean;
  onActivate: () => void;
}) {
  const state = invitationState(invitation);
  const tier = activeTier(invitation);
  const title = invitationTitle(invitation);
  const editor = `/invitation/${invitation.invitationId}/preview`;
  const category = toCategory(invitation.eventCategory);
  const events = (invitation.invitationEvent || [])
    .filter((e) => !Number.isNaN(new Date(e.startTime).getTime()))
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  // Acara terdekat yang belum mulai; kalau semua sudah lewat, acara pertama
  const upcoming = events.find((e) => new Date(e.startTime).getTime() > Date.now());
  const event = upcoming ?? events[0];

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/${invitation.invitationUrl}`);
      toast.success('Link undangan disalin');
    } catch {
      toast.error('Link gagal disalin');
    }
  };

  const cover = <ThemeCover sizes='128px' name={invitation.product?.productName || ''} src={invitation.product?.coverImage} />;
  const coverStyle = `block aspect-[7/10] w-24 flex-shrink-0 sm:w-32 self-start overflow-hidden rounded-md ${state === 'expired' ? 'opacity-60 grayscale' : ''}`;

  return (
    <article className='coret flex flex-col bg-(--lembar) text-white'>
      <div className='flex flex-1 gap-4 p-5 sm:gap-6 sm:p-6'>
        {state === 'expired'
          ? <div className={coverStyle}>{cover}</div>
          : <Link href={editor} tabIndex={-1} aria-hidden='true' className={coverStyle}>{cover}</Link>}
        <div className='flex min-w-0 flex-1 flex-col'>
          <div className='flex items-center justify-between gap-2 text-xs font-semibold'>
            <p>
              <span className={STATES[state].style}>{STATES[state].label}</span>
              <span className='text-gray-300'> · {tier && state === 'active' ? PACKAGES[tier].name : CATEGORY_INFO[category].label}</span>
            </p>
            {state === 'active' && tier && tier !== 'platinum' && (
              // Bidang sentuhnya 44px walau tulisannya kecil
              <button onClick={onActivate} className='-my-3.5 -mr-2 min-h-11 flex-shrink-0 px-2 underline underline-offset-4'>Naik kelas</button>
            )}
          </div>
          <h2 className='judul mt-3 line-clamp-2 break-words text-[1.75rem] leading-[1.3] sm:text-4xl sm:leading-[1.25]'>{title}</h2>
          {event && (
            <div className='mt-2 space-y-1 text-sm leading-relaxed text-gray-300 sm:text-base'>
              <p>{formatEventDate(event.startTime)}</p>
              {event.location && <p className='truncate'>{event.location}</p>}
            </div>
          )}
          <p className='mt-auto flex flex-wrap items-baseline gap-x-4 gap-y-1 pt-4'>
            {event && <span className={`text-lg font-semibold ${upcoming && state !== 'expired' ? 'text-pink-400' : 'text-gray-300'}`}>{daysUntil(new Date(event.startTime))}</span>}
            <GuestSummary invitationId={invitation.invitationId} />
            {invitation.viewCount > 0 && <span className='text-sm text-gray-300'>Dibuka {invitation.viewCount.toLocaleString('id-ID')} kali</span>}
          </p>
        </div>
      </div>

      <div className='mx-5 flex items-center gap-1 border-t border-(--tinta)/20 py-3.5 sm:mx-6 sm:gap-2'>
        {state === 'active' ? (
          <button onClick={copyLink} className={`coret ${mainStyle} hover:bg-white/10`}><Copy size={18} aria-hidden='true' /> Salin link</button>
        ) : (
          <button onClick={onActivate} disabled={activating} className={`${mainStyle} rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-50`}>
            {activating ? <Loader2 size={18} className='animate-spin' /> : <Zap size={18} aria-hidden='true' />}
            {activating ? 'Membuka…' : state === 'draft' ? 'Aktifkan' : 'Perpanjang'}
          </button>
        )}
        {state !== 'expired' && <Link href={editor} className={actionStyle}><Pencil size={18} aria-hidden='true' /> Edit</Link>}
        <Link href={`/dashboard/guests?inv=${invitation.invitationId}`} className={actionStyle}><Users size={18} aria-hidden='true' /> Tamu</Link>
        {state === 'active' && (
          <a href={`/${invitation.invitationUrl}`} target='_blank' rel='noopener noreferrer' className={actionStyle}>
            <ExternalLink size={18} aria-hidden='true' /> Buka
          </a>
        )}
      </div>
    </article>
  );
}
