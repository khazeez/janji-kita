'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { Copy, ExternalLink, Loader2, Pencil, Users, Zap } from 'lucide-react';
import ThemeCover from '@/components/catalogue/ThemeCover';
import { useCountdown } from '@/hooks/useCountdown';
import { useGuests } from '@/hooks/useData';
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
  active: { label: 'Aktif', style: 'text-green-400' },
  draft: { label: 'Belum aktif', style: 'text-yellow-300' },
  expired: { label: 'Kadaluarsa', style: 'text-gray-400' },
};

function daysUntil(date: Date) {
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(date) - midnight(new Date())) / 86400000);
  if (days === 0) return 'Hari ini';
  if (days === 1) return 'Besok';
  return days > 1 ? `${days} hari lagi` : 'Sudah lewat';
}

const actionStyle =
  'flex min-h-14 flex-1 flex-col items-center justify-center gap-1 rounded-xl text-xs font-medium text-gray-300 transition-colors hover:bg-white/5 hover:text-white';

function GuestSummary({ invitationId }: { invitationId: string }) {
  const { data: guests } = useGuests(invitationId);
  const invited = guests?.filter((g) => !g.isWalkIn) || [];
  if (!invited.length) return null;
  const coming = invited.reduce((sum, g) => sum + (g.rsvpStatus === 'ATTENDING' ? g.rsvpPax || 0 : 0), 0);
  return <p className='text-sm text-gray-400'>{invited.length} tamu · {coming} orang hadir</p>;
}

function EventCountdown({ target }: { target: Date }) {
  const left = useCountdown(target.toISOString());
  return (
    <dl role='timer' aria-label='Hitung mundur acara' className='mx-4 mb-4 grid grid-cols-4 gap-2 text-center'>
      {Object.entries(left).map(([label, value]) => (
        <div key={label} className='flex flex-col-reverse rounded-xl bg-gray-900/60 py-2'>
          <dt className='text-xs text-gray-400'>{label}</dt>
          <dd className='text-xl font-bold tabular-nums text-pink-300'>{String(value).padStart(2, '0')}</dd>
        </div>
      ))}
    </dl>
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
  const eventTimes = (invitation.invitationEvent || [])
    .map((e) => new Date(e.startTime).getTime())
    .filter((t) => !Number.isNaN(t))
    .sort((a, b) => a - b);
  // Acara terdekat yang belum mulai; kalau semua sudah lewat, acara pertama
  const upcoming = eventTimes.find((t) => t > Date.now());
  const eventTime = upcoming ?? eventTimes[0];
  const eventDate = eventTime === undefined ? null : new Date(eventTime);
  const showCountdown = upcoming !== undefined && state !== 'expired';

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/${invitation.invitationUrl}`);
      toast.success('Link undangan disalin');
    } catch {
      toast.error('Link gagal disalin');
    }
  };

  return (
    <article className='flex flex-col rounded-2xl border border-gray-700 bg-gray-800/60'>
      <div className='flex gap-4 p-4'>
        <div className='h-28 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-gray-900'>
          <ThemeCover name={invitation.product?.productName || ''} src={invitation.product?.coverImage} />
        </div>
        <div className='flex min-w-0 flex-1 flex-col gap-1'>
          <span className={`text-xs font-semibold ${STATES[state].style}`}>{STATES[state].label}</span>
          <h2 className='line-clamp-2 break-words text-lg font-bold leading-snug'>{title}</h2>
          {eventDate && (
            <p className='text-sm text-gray-300'>
              {eventDate.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
              {!showCountdown && ` · ${daysUntil(eventDate)}`}
            </p>
          )}
          <GuestSummary invitationId={invitation.invitationId} />
        </div>
      </div>

      {showCountdown && eventDate && <EventCountdown target={eventDate} />}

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

      <div className='mt-auto flex gap-1 border-t border-gray-700 p-1.5'>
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
    </article>
  );
}
