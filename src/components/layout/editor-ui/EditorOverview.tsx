'use client';

import Link from 'next/link';
import { Check, ChevronRight, Eye } from 'lucide-react';
import type { AllInvitationData } from '@/types/interface';
import type { Missing } from '@/lib/completeness';
import { useGuests } from '@/hooks/useData';
import EditorCollaborators from './EditorCollaborators';

interface Props {
  data: AllInvitationData;
  missing: Missing[];
  isNew: boolean;
  isOwner: boolean;
  onOpen: (tab: Missing['tab'], field?: string) => void;
  onPreview: () => void;
}

const PARTS: { tab: Missing['tab']; label: string }[] = [
  { tab: 'basic', label: 'Nama dan foto' },
  { tab: 'event', label: 'Lokasi acara' },
  { tab: 'gallery', label: 'Galeri foto' },
  { tab: 'gift', label: 'Hadiah' },
];

function GuestRow({ invitationId }: { invitationId: string }) {
  const { data: guests } = useGuests(invitationId);
  return (
    <li>
      <Link href={`/dashboard/guests?inv=${invitationId}`} className='flex min-h-16 items-center gap-4 px-4 py-3 hover:bg-white/5'>
        <Mark done={!!guests?.length} />
        <span className='flex-1'>
          <span className='block font-semibold text-white'>Daftar tamu</span>
          <span className='block text-sm text-gray-400'>{guests?.length ? `${guests.length} tamu` : 'Tiap tamu dapat link sendiri'}</span>
        </span>
        <ChevronRight size={18} className='text-gray-500' aria-hidden='true' />
      </Link>
    </li>
  );
}

function Mark({ done, count }: { done: boolean; count?: number }) {
  return (
    <span
      className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border text-sm font-bold ${
        done ? 'border-green-500 bg-green-500/20 text-green-300' : count ? 'border-amber-400 bg-amber-400/15 text-amber-300' : 'border-white/25'
      }`}
    >
      {done ? <Check size={16} aria-label='Lengkap' /> : count}
    </span>
  );
}

/** Undangan sudah jadi sejak awal; daftar ini menunjukkan data yang masih kosong */
export default function EditorOverview({ data, missing, isNew, isOwner, onOpen, onPreview }: Props) {
  return (
    <div className='space-y-8'>
      <div className='space-y-5'>
        <div>
          <h2 className='text-xl font-bold text-white'>{isNew ? 'Undangan Anda sudah jadi' : 'Lengkapi undangan'}</h2>
          <p className='mt-1 text-sm text-gray-300'>
            {missing.length
              ? `${missing.length} data belum diisi. Yang kosong tidak tampil di undangan.`
              : 'Semua data sudah terisi.'}
          </p>
        </div>
        <button
          onClick={onPreview}
          className='flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-pink-600 font-semibold text-white hover:bg-pink-500 md:hidden'
        >
          <Eye size={18} /> Lihat undangan
        </button>
        <ul className='divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10'>
          {PARTS.map(({ tab, label }) => {
            const empty = missing.filter((m) => m.tab === tab);
            return (
              <li key={tab}>
                <button onClick={() => onOpen(tab, empty[0]?.field)} className='flex min-h-16 w-full items-center gap-4 px-4 py-3 text-left hover:bg-white/5'>
                  <Mark done={!empty.length} count={empty.length} />
                  <span className='flex-1'>
                    <span className='block font-semibold text-white'>{label}</span>
                    <span className={`block text-sm ${empty.length ? 'text-amber-200' : 'text-gray-400'}`}>
                      {empty.length ? `Belum diisi: ${empty.map((m) => m.label.toLowerCase()).join(', ')}` : 'Lengkap'}
                    </span>
                  </span>
                  <ChevronRight size={18} className='flex-shrink-0 text-gray-500' aria-hidden='true' />
                </button>
              </li>
            );
          })}
          {isOwner && <GuestRow invitationId={data.invitationId} />}
        </ul>
        {isOwner && data.invitationStatus === 'draft' && (
          <p className='text-sm text-gray-300'>
            Undangan belum bisa dibuka tamu.{' '}
            <Link href='/dashboard' className='font-semibold text-pink-300 underline underline-offset-4'>Aktifkan dari dashboard</Link>{' '}
            kalau sudah siap dibagikan.
          </p>
        )}
      </div>
      {isOwner && <EditorCollaborators invitationId={data.invitationId} />}
    </div>
  );
}
