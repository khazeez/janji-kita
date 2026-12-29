'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { ClipboardList, Copy, ExternalLink, Loader2, Pencil, Users, Zap } from 'lucide-react';
import ThemeCover from '@/components/catalogue/ThemeCover';
import { useCountdown } from '@/hooks/useCountdown';
import { useGuests } from '@/hooks/useData';
import { CATEGORY_INFO, toCategory } from '@/lib/eventCategory';
import { formatEventDate, formatEventTime } from '@/lib/eventTime';
import { invitationTitle } from '@/lib/invitation';
import { activeTier, PACKAGES } from '@/lib/packages';
import type { AllInvitationData } from '@/types/interface';

export type InvitationState = 'active' | 'draft' | 'expired';

/** Masa aktif: EXPIRED_AT; null = selamanya. Undangan lama tanpa tanggal: 6 bulan sejak terbit atau dibuat. */
export function getExpiry(invitation: AllInvitationData) {
  if (invitation.expiredAt) return new Date(invitation.expiredAt);
  if (invitation.packageTier === 'platinum') return null;
  const date = new Date(invitation.publishedAt || invitation.createdAt);
  date.setMonth(date.getMonth() + 6);
  return date;
}

export function getState(invitation: AllInvitationData): InvitationState {
  const expiry = getExpiry(invitation);
  if (invitation.invitationStatus === 'expired' || (expiry && new Date() > expiry)) return 'expired';
  return invitation.invitationStatus === 'published' ? 'active' : 'draft';
}

const STATES = {
  active: { label: 'Aktif', style: 'text-green-400' },
  draft: { label: 'Belum aktif', style: 'text-yellow-300' },
  expired: { label: 'Kadaluarsa', style: 'text-gray-300' },
};

// Bagian depan amplop dengan lekukan V di atasnya
const POCKET = 'polygon(0 0, 50% 2.75rem, 100% 0, 100% 100%, 0 100%)';

// Tepi bergerigi seperti perangko
const STAMP_MASK =
  'linear-gradient(#000 0 0) center / calc(100% - 6px) calc(100% - 6px) no-repeat, radial-gradient(circle 3px, #000 95%, transparent) 0 0 / 8px 8px';

function daysUntil(date: Date) {
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(date) - midnight(new Date())) / 86400000);
  if (days === 0) return 'Hari ini';
  if (days === 1) return 'Besok';
  return days > 1 ? `${days} hari lagi` : 'Sudah lewat';
}

const actionStyle =
  'flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-xs font-medium text-gray-300 transition-colors hover:bg-white/10 hover:text-white';

function GuestSummary({ invitationId }: { invitationId: string }) {
  const { data: guests } = useGuests(invitationId);
  const invited = guests?.filter((g) => !g.isWalkIn) || [];
  if (!invited.length) return null;
  const coming = invited.reduce((sum, g) => sum + (g.rsvpStatus === 'ATTENDING' ? g.rsvpPax || 0 : 0), 0);
  return <p className='text-sm text-gray-300'>{invited.length} tamu · {coming} orang hadir</p>;
}

function EventCountdown({ target }: { target: Date }) {
  const { Hari, ...rest } = useCountdown(target.toISOString());
  return (
    <div role='timer' aria-label='Hitung mundur acara' className='flex items-end justify-center gap-5'>
      <p className='flex items-baseline gap-1.5'>
        <span className='judul text-6xl leading-none'>{Hari}</span> hari
      </p>
      <dl className='flex gap-3 text-center'>
        {Object.entries(rest).map(([label, value]) => (
          <div key={label} className='flex flex-col-reverse'>
            <dt className='text-xs text-gray-300'>{label.toLowerCase()}</dt>
            <dd className='text-lg font-semibold leading-tight tabular-nums'>{String(value).padStart(2, '0')}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export default function InvitationCard({ invitation, activating, onActivate }: {
  invitation: AllInvitationData;
  activating: boolean;
  onActivate: () => void;
}) {
  const state = getState(invitation);
  const tier = activeTier(invitation);
  const title = invitationTitle(invitation);
  const editor = `/invitation/${invitation.invitationId}/preview`;
  const category = toCategory(invitation.eventCategory);
  const user = invitation.invitationDataUser;
  const initials = [user?.groomNickName, category === 'wedding' && user?.brideNickName]
    .map((name) => (name || '').trim().charAt(0).toUpperCase())
    .filter(Boolean);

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

  return (
    <article
      className={`group flex flex-col text-white ${state === 'expired' ? 'grayscale' : ''}`}
    >
      {/* Surat yang menyembul dari amplop */}
      <div className='px-4 pt-3'>
        <div className='flex min-h-52 md:min-h-62 gap-3 border-2 border-b-0 border-(--tinta) bg-(--lembar) p-4 pb-16 transition-transform duration-300 motion-safe:group-hover:-translate-y-1.5'>
          <div className='min-w-0 flex-1'>
            <p className='text-xs font-semibold'>
              <span className={STATES[state].style}>{STATES[state].label}</span>
              <span className='text-gray-300'> · {tier && state === 'active' ? PACKAGES[tier].name : CATEGORY_INFO[category].label}</span>
            </p>
            <h2 className='mt-2 line-clamp-2 judul break-words text-3xl leading-tight'>{title}</h2>
            {event && (
              <div className='mt-2 text-sm text-gray-200'>
                <p>{formatEventDate(event.startTime)}</p>
                <p>{formatEventTime(event.startTime, event.endTime)}</p>
                {event.location && <p className='truncate'>{event.location}</p>}
              </div>
            )}
          </div>
          <div className='h-24 w-[72px] flex-shrink-0 rotate-3 bg-[#ffc4d8] p-1.5' style={{ mask: STAMP_MASK, WebkitMask: STAMP_MASK }}>
            <ThemeCover name={invitation.product?.productName || ''} src={invitation.product?.coverImage} />
          </div>
        </div>
      </div>

      {/* Bagian depan amplop */}
      <div className='relative -mt-12 flex flex-1 flex-col pt-20'>
        {/* Dua lapis: yang luar jadi garis tepinya */}
        <div aria-hidden='true' className='absolute inset-0 bg-(--tinta)' style={{ clipPath: POCKET }} />
        <div aria-hidden='true' className='absolute inset-x-0.5 bottom-0.5 top-[3px] bg-(--amplop)' style={{ clipPath: POCKET }} />
        <div
          aria-hidden='true'
          className='absolute left-1/2 top-3 flex h-14 w-14 -translate-x-1/2 -rotate-6 items-center justify-center rounded-[48%_52%_55%_45%/52%_46%_54%_48%] bg-pink-600 font-madelyn text-xl text-white shadow-[inset_0_0_0_4px_#be185d,0_3px_6px_rgba(0,0,0,0.35)]'
        >
          {initials.join('&') || title.charAt(0).toUpperCase()}
        </div>

        <div className='relative flex flex-1 flex-col'>
          <div className='flex flex-1 flex-col items-center justify-center gap-2 px-4 pb-4 text-center'>
            {upcoming && state !== 'expired'
              ? <EventCountdown target={new Date(upcoming.startTime)} />
              : event && <p className='text-lg font-semibold'>{daysUntil(new Date(event.startTime))}</p>}
            <GuestSummary invitationId={invitation.invitationId} />
          </div>

          {state === 'draft' && (
            <button
              onClick={onActivate}
              disabled={activating}
              className='mx-4 mb-3 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-pink-600 text-sm font-semibold transition-colors hover:bg-pink-500 disabled:opacity-50'
            >
              {activating ? <Loader2 size={18} className='animate-spin' /> : <Zap size={18} aria-hidden='true' />}
              {activating ? 'Membuka…' : 'Aktifkan'}
            </button>
          )}

          {state === 'active' && tier && tier !== 'platinum' && (
            <button onClick={onActivate} className='mx-auto mb-2 min-h-11 px-4 text-sm font-semibold underline underline-offset-4'>Naik kelas</button>
          )}

          <div className='mt-auto flex gap-1 border-t border-(--tinta)/25 p-1.5'>
            <Link href={`/dashboard/guests?inv=${invitation.invitationId}`} className={actionStyle}>
              <Users size={20} aria-hidden='true' /> Tamu
            </Link>
            <Link href={`/dashboard/planner?inv=${invitation.invitationId}`} className={actionStyle}>
              <ClipboardList size={20} aria-hidden='true' /> Planner
            </Link>
            {state !== 'expired' && (
              <Link href={editor} className={actionStyle}><Pencil size={20} aria-hidden='true' /> Edit</Link>
            )}
            {state === 'active' && (
              <>
                <button onClick={copyLink} className={actionStyle}><Copy size={20} aria-hidden='true' /> Salin link</button>
                <a href={`/${invitation.invitationUrl}`} target='_blank' rel='noopener noreferrer' className={actionStyle}>
                  <ExternalLink size={20} aria-hidden='true' /> Buka
                </a>
              </>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
