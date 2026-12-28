'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { Copy, ExternalLink, Loader2, Pencil, Users, Zap } from 'lucide-react';
import ThemeCover from '@/components/catalogue/ThemeCover';
import { useCountdown } from '@/hooks/useCountdown';
import { useGuests } from '@/hooks/useData';
import { CATEGORY_INFO, toCategory, type EventCategory } from '@/lib/eventCategory';
import { formatEventDate, formatEventTime } from '@/lib/eventTime';
import { invitationTitle } from '@/lib/invitation';
import type { AllInvitationData } from '@/types/interface';

export type InvitationState = 'active' | 'draft' | 'expired';

/** Masa aktif: EXPIRED_AT, atau 6 bulan sejak terbit/dibuat kalau kosong */
export function getExpiry(invitation: AllInvitationData) {
  if (invitation.expiredAt) return new Date(invitation.expiredAt);
  const date = new Date(invitation.publishedAt || invitation.createdAt);
  date.setMonth(date.getMonth() + 6);
  return date;
}

export function getState(invitation: AllInvitationData): InvitationState {
  if (invitation.invitationStatus === 'expired' || new Date() > getExpiry(invitation)) return 'expired';
  return invitation.invitationStatus === 'published' ? 'active' : 'draft';
}

const STATES = {
  active: { label: 'Aktif', style: 'text-green-800' },
  draft: { label: 'Belum aktif', style: 'text-amber-800' },
  expired: { label: 'Kadaluarsa', style: 'text-stone-600' },
};

/** Warna amplop: [bagian depan, bagian dalam] */
const ENVELOPE: Record<EventCategory, [string, string]> = {
  wedding: ['#8e3b52', '#54202f'],
  birthday: ['#a84a18', '#632809'],
  circumcision: ['#1f6b5a', '#0f3d33'],
  gathering: ['#6b6526', '#3d3a12'],
  corporate: ['#2f5487', '#182f50'],
  other: ['#5b4a8a', '#332852'],
};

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
  'flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-xs font-medium text-white/85 transition-colors hover:bg-white/10 hover:text-white';

function GuestSummary({ invitationId }: { invitationId: string }) {
  const { data: guests } = useGuests(invitationId);
  const invited = guests?.filter((g) => !g.isWalkIn) || [];
  if (!invited.length) return null;
  const coming = invited.reduce((sum, g) => sum + (g.rsvpStatus === 'ATTENDING' ? g.rsvpPax || 0 : 0), 0);
  return <p className='text-sm text-white/85'>{invited.length} tamu · {coming} orang hadir</p>;
}

function EventCountdown({ target }: { target: Date }) {
  const { Hari, ...rest } = useCountdown(target.toISOString());
  return (
    <div role='timer' aria-label='Hitung mundur acara' className='flex items-end justify-center gap-5'>
      <p className='flex items-baseline gap-1.5'>
        <span className='text-5xl font-bold leading-none tabular-nums'>{Hari}</span> hari
      </p>
      <dl className='flex gap-3 text-center'>
        {Object.entries(rest).map(([label, value]) => (
          <div key={label} className='flex flex-col-reverse'>
            <dt className='text-xs text-white/85'>{label.toLowerCase()}</dt>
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
  const title = invitationTitle(invitation);
  const editor = `/invitation/${invitation.invitationId}/preview`;
  const category = toCategory(invitation.eventCategory);
  const [front, inside] = ENVELOPE[category];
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
      className={`group flex flex-col overflow-hidden rounded-3xl text-white ${state === 'expired' ? 'grayscale' : ''}`}
      style={{ background: inside }}
    >
      {/* Surat yang menyembul dari amplop */}
      <div className='px-4 pt-5'>
        <div className='flex min-h-52 md:min-h-62 gap-3 rounded-t-lg bg-[#fbf3e6] p-4 pb-16 text-stone-900 transition-transform duration-300 motion-safe:group-hover:-translate-y-1.5'>
          <div className='min-w-0 flex-1'>
            <p className='text-xs font-semibold'>
              <span className={STATES[state].style}>{STATES[state].label}</span>
              <span className='text-stone-600'> · {CATEGORY_INFO[category].label}</span>
            </p>
            <h2 className='mt-2 line-clamp-2 break-words font-brown-sugar text-3xl leading-tight'>{title}</h2>
            {event && (
              <div className='mt-2 text-sm text-stone-700'>
                <p>{formatEventDate(event.startTime)}</p>
                <p>{formatEventTime(event.startTime, event.endTime)}</p>
                {event.location && <p className='truncate'>{event.location}</p>}
              </div>
            )}
          </div>
          <div className='h-24 w-[72px] flex-shrink-0 rotate-3 bg-white p-1.5' style={{ mask: STAMP_MASK, WebkitMask: STAMP_MASK }}>
            <ThemeCover name={invitation.product?.productName || ''} src={invitation.product?.coverImage} />
          </div>
        </div>
      </div>

      {/* Bagian depan amplop */}
      <div className='relative -mt-12 flex flex-1 flex-col pt-20'>
        <div aria-hidden='true' className='absolute inset-0 drop-shadow-[0_-3px_5px_rgba(0,0,0,0.35)]'>
          <div className='h-full' style={{ background: front, clipPath: 'polygon(0 0, 50% 2.75rem, 100% 0, 100% 100%, 0 100%)' }} />
        </div>
        <div
          aria-hidden='true'
          className='absolute left-1/2 top-3 flex h-14 w-14 -translate-x-1/2 -rotate-6 items-center justify-center rounded-[48%_52%_55%_45%/52%_46%_54%_48%] bg-[#d9a441] font-brown-sugar text-lg text-[#4a2f06] shadow-[inset_0_0_0_4px_#c28d2c,0_3px_6px_rgba(0,0,0,0.35)]'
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
              className='mx-4 mb-3 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#fbf3e6] text-sm font-semibold text-stone-900 transition-colors hover:bg-white disabled:opacity-50'
            >
              {activating ? <Loader2 size={18} className='animate-spin' /> : <Zap size={18} aria-hidden='true' />}
              {activating ? 'Membuka…' : 'Aktifkan'}
            </button>
          )}

          <div className='mt-auto flex gap-1 border-t border-white/20 p-1.5'>
            <Link href={`/dashboard/guests?inv=${invitation.invitationId}`} className={actionStyle}>
              <Users size={20} aria-hidden='true' /> Tamu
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
