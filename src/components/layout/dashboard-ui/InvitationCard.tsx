'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { Calendar, CheckCircle, Clock, Copy, ExternalLink, Loader2, Pencil, Users, Zap } from 'lucide-react';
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
  active: { label: 'Aktif', style: 'bg-green-500/10 text-green-400', icon: CheckCircle },
  draft: { label: 'Belum aktif', style: 'bg-yellow-500/10 text-yellow-300', icon: Clock },
  expired: { label: 'Kadaluarsa', style: 'bg-gray-500/20 text-gray-300', icon: Clock },
};

const formatDate = (date: Date) =>
  date.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

function daysUntil(date: Date) {
  const midnight = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((midnight(date) - midnight(new Date())) / 86400000);
  if (days === 0) return 'Hari ini';
  if (days === 1) return 'Besok';
  return days > 1 ? `${days} hari lagi` : 'Sudah lewat';
}

const secondaryButton =
  'flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl bg-gray-700 hover:bg-gray-600 text-sm font-semibold transition-colors';
const primaryButton =
  'flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl bg-pink-600 hover:bg-pink-500 text-sm font-semibold transition-colors disabled:opacity-50';

function GuestSummary({ invitationId }: { invitationId: string }) {
  const { data: guests, error } = useGuests(invitationId);
  if (error) return null;

  const invited = guests?.filter((g) => !g.isWalkIn) || [];
  const stats = [
    { label: 'Diundang', value: invited.length },
    {
      label: 'Akan hadir',
      value: invited.reduce((sum, g) => sum + (g.rsvpStatus === 'ATTENDING' ? g.rsvpPax || 0 : 0), 0),
    },
    { label: 'Belum jawab', value: invited.filter((g) => g.rsvpStatus === 'PENDING').length },
  ];
  return (
    <dl className='grid grid-cols-3 rounded-xl bg-gray-900/50 py-3 text-center'>
      {stats.map((s) => (
        <div key={s.label} className='flex flex-col-reverse'>
          <dt className='text-xs text-gray-400'>{s.label}</dt>
          <dd className='text-xl font-bold'>{guests ? s.value : '–'}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function InvitationCard({
  invitation,
  activating,
  onActivate,
}: {
  invitation: AllInvitationData;
  activating: boolean;
  onActivate: () => void;
}) {
  const state = getState(invitation);
  const { label, style, icon: StateIcon } = STATES[state];
  const title = invitationTitle(invitation);
  const eventTimes = (invitation.invitationEvent || [])
    .map((e) => new Date(e.startTime).getTime())
    .filter((t) => !Number.isNaN(t));
  const eventDate = eventTimes.length ? new Date(Math.min(...eventTimes)) : null;
  const url = `${window.location.origin}/${invitation.invitationUrl}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success('Link undangan disalin');
    } catch {
      toast.error('Link gagal disalin');
    }
  };

  return (
    <article className='flex flex-col gap-4 rounded-2xl border border-gray-700 bg-gray-800/60 p-5'>
      <div className='flex items-start justify-between gap-3'>
        <div className='min-w-0'>
          <h2 className='text-lg font-bold break-words'>{title}</h2>
          {invitation.product?.productName && (
            <p className='text-sm text-gray-400'>Tema {invitation.product.productName}</p>
          )}
        </div>
        <span className={`flex flex-shrink-0 items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${style}`}>
          <StateIcon size={14} aria-hidden='true' /> {label}
        </span>
      </div>

      {eventDate && (
        <p className='flex items-start gap-2 text-sm text-gray-300'>
          <Calendar size={16} className='mt-0.5 flex-shrink-0 text-pink-400' aria-hidden='true' />
          <span>
            {formatDate(eventDate)} <span className='font-semibold text-white'>· {daysUntil(eventDate)}</span>
          </span>
        </p>
      )}

      <GuestSummary invitationId={invitation.invitationId} />

      {state === 'active' && (
        <div>
          <div className='flex items-center rounded-xl border border-gray-700'>
            <a
              href={url}
              target='_blank'
              rel='noopener noreferrer'
              className='flex min-h-11 min-w-0 flex-1 items-center gap-2 px-3 text-sm text-gray-300 hover:text-white'
            >
              <ExternalLink size={16} className='flex-shrink-0' aria-hidden='true' />
              <span className='truncate'>{url.replace(/^https?:\/\//, '')}</span>
            </a>
            <button
              onClick={copyLink}
              aria-label={`Salin link undangan ${title}`}
              className='flex h-11 w-11 flex-shrink-0 items-center justify-center text-gray-300 hover:text-white'
            >
              <Copy size={16} />
            </button>
          </div>
          <p className='mt-2 text-xs text-gray-400'>
            Aktif sampai {getExpiry(invitation).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>
      )}
      {state === 'draft' && (
        <p className='text-sm text-gray-400'>Aktifkan supaya undangan bisa dibuka dan dibagikan ke tamu.</p>
      )}
      {state === 'expired' && (
        <p className='text-sm text-gray-400'>Masa aktif sudah berakhir. Data tamunya masih bisa dilihat dan diunduh.</p>
      )}

      <div className='mt-auto grid grid-cols-2 gap-3'>
        {state === 'draft' && (
          <button onClick={onActivate} disabled={activating} className={`${primaryButton} col-span-2`}>
            {activating ? <Loader2 size={16} className='animate-spin' /> : <Zap size={16} />}
            {activating ? 'Memproses...' : 'Aktifkan undangan'}
          </button>
        )}
        <Link
          href={`/dashboard/guests?inv=${invitation.invitationId}`}
          className={`${state === 'active' ? primaryButton : secondaryButton} ${state === 'expired' ? 'col-span-2' : ''}`}
        >
          <Users size={16} /> {state === 'expired' ? 'Lihat tamu' : 'Kelola tamu'}
        </Link>
        {state !== 'expired' && (
          <Link href={`/invitation/${invitation.invitationId}/preview`} className={secondaryButton}>
            <Pencil size={16} /> Edit
          </Link>
        )}
      </div>
    </article>
  );
}
