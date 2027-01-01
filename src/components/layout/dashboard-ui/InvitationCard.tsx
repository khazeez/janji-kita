'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { Copy, ExternalLink, Loader2, Pencil, Users, Zap } from 'lucide-react';
import Doodle from '@/components/coretan/Doodle';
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
  'flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg text-sm font-medium text-gray-300 transition-colors hover:bg-white/10 hover:text-white';
const mainStyle = 'flex min-h-12 w-full items-center justify-center gap-2 whitespace-nowrap px-2 text-sm font-semibold transition-colors';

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

  const cover = <ThemeCover sizes='280px' name={invitation.product?.productName || ''} src={invitation.product?.coverImage} />;
  const coverStyle = `absolute inset-x-[10%] top-0 block aspect-[7/10] overflow-hidden rounded-sm border-4 border-[#fff] bg-[#fff] shadow-md ${state === 'expired' ? 'brightness-90 grayscale' : 'transition-transform hover:-translate-y-2'}`;

  return (
    // Amplop terbuka: bagian dalamnya di belakang, undangannya menyembul, lalu badan amplop di depan
    <article className='relative mx-auto flex w-full max-w-88 flex-col text-white sm:mx-0'>
      <div aria-hidden='true' className='absolute inset-x-0 top-40 h-16 rounded-t-lg border-2 border-b-0 border-(--tinta) bg-[#f7b3cb]' />
      <div className='relative h-40'>
        {state === 'expired'
          ? <div className={coverStyle}>{cover}</div>
          : <Link href={editor} tabIndex={-1} aria-hidden='true' className={coverStyle}>{cover}</Link>}
      </div>

      <div className='pointer-events-none relative flex flex-1 flex-col'>
        <div aria-hidden='true' className='relative h-14 border-x-2 border-(--tinta)'>
          <svg viewBox='0 0 300 56' preserveAspectRatio='none' className='absolute inset-0 h-full w-full' fill='var(--lembar)' stroke='var(--tinta)' strokeWidth='2' strokeLinejoin='round'>
            <path stroke='none' d='M0 3 143 52q7 3 14 0L300 3v54H0Z' />
            <path vectorEffect='non-scaling-stroke' fill='none' d='M0 3 143 52q7 3 14 0L300 3' />
          </svg>
          <span className='absolute left-1/2 top-full flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-pink-600 text-[#fff]'>
            <Doodle name='hati' className='h-4 w-5' />
          </span>
        </div>
        <div className='pointer-events-auto flex flex-1 flex-col rounded-b-xl border-2 border-t-0 border-(--tinta) bg-(--lembar) px-5 pb-3 pt-8 text-center'>
          <p className='text-xs font-semibold'>
            <span className={STATES[state].style}>{STATES[state].label}</span>
            <span className='text-gray-300'> · {tier && state === 'active' ? PACKAGES[tier].name : CATEGORY_INFO[category].label}</span>
            {state === 'active' && tier && tier !== 'platinum' && (
              // Bidang sentuhnya 44px walau tulisannya kecil
              <button onClick={onActivate} className='-my-3.5 min-h-11 px-2 underline underline-offset-4'>Naik kelas</button>
            )}
          </p>
          <h2 className='judul mt-2 line-clamp-2 break-words text-3xl leading-[1.3]'>{title}</h2>
          {event && (
            <div className='mt-2 space-y-1 text-sm leading-relaxed text-gray-300'>
              <p>{formatEventDate(event.startTime)}</p>
              {event.location && <p className='truncate'>{event.location}</p>}
            </div>
          )}
          {event && <p className={`mt-3 font-semibold ${upcoming && state !== 'expired' ? 'text-pink-400' : 'text-gray-300'}`}>{daysUntil(new Date(event.startTime))}</p>}
          <p className='mb-5 mt-1 flex flex-wrap justify-center gap-x-4'>
            <GuestSummary invitationId={invitation.invitationId} />
            {invitation.viewCount > 0 && <span className='text-sm text-gray-300'>Dibuka {invitation.viewCount.toLocaleString('id-ID')} kali</span>}
          </p>

          <div className='mt-auto'>
            {state === 'active' ? (
              <button onClick={copyLink} className={`coret ${mainStyle} hover:bg-white/10`}><Copy size={18} aria-hidden='true' /> Salin link</button>
            ) : (
              <button onClick={onActivate} disabled={activating} className={`${mainStyle} rounded-xl bg-pink-600 hover:bg-pink-500 disabled:opacity-50`}>
                {activating ? <Loader2 size={18} className='animate-spin' /> : <Zap size={18} aria-hidden='true' />}
                {activating ? 'Membuka…' : state === 'draft' ? 'Aktifkan' : 'Perpanjang'}
              </button>
            )}
            <div className='mt-2 flex'>
              {state !== 'expired' && <Link href={editor} className={actionStyle}><Pencil size={16} aria-hidden='true' /> Edit</Link>}
              <Link href={`/dashboard/guests?inv=${invitation.invitationId}`} className={actionStyle}><Users size={16} aria-hidden='true' /> Tamu</Link>
              {state === 'active' && (
                <a href={`/${invitation.invitationUrl}`} target='_blank' rel='noopener noreferrer' className={actionStyle}>
                  <ExternalLink size={16} aria-hidden='true' /> Buka
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
