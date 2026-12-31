'use client';

import { BookHeart, Calendar, Check, ChevronRight, Gift, Image as ImageIcon, Users } from 'lucide-react';
import type { Missing } from '@/lib/completeness';

type Tujuan = Missing['tab'] | 'story';

interface Props {
  missing: Missing[];
  isNew: boolean;
  onOpen: (tab: Tujuan) => void;
  /** Hanya untuk pemilik */
  onShare?: () => void;
}

const PARTS = [
  { tab: 'basic', label: 'Nama dan foto', icon: Users },
  { tab: 'event', label: 'Waktu dan tempat', icon: Calendar },
  { tab: 'gallery', label: 'Galeri foto', icon: ImageIcon },
  { tab: 'story', label: 'Cerita kalian', icon: BookHeart },
  { tab: 'gift', label: 'Hadiah', icon: Gift },
] as const satisfies { tab: Tujuan; label: string; icon: unknown }[];

/** Semua isi undangan dalam satu daftar, dengan keterangan yang masih kosong */
export default function EditorOverview({ missing, isNew, onOpen, onShare }: Props) {
  return (
    <div className='space-y-6'>
      {isNew && <p className='text-sm text-gray-300'>Undanganmu sudah jadi, tinggal dilengkapi. Yang kosong tidak tampil di undangan.</p>}
      <ul>
        {PARTS.map(({ tab, label, icon: Icon }) => {
          const empty = missing.filter((m) => m.tab === tab);
          return (
            <li key={tab}>
              <button onClick={() => onOpen(tab)} className='group flex min-h-16 w-full items-center gap-4 text-left'>
                <Icon size={20} className='flex-shrink-0 text-gray-400 group-hover:text-pink-400' aria-hidden='true' />
                <span className='min-w-0 flex-1'>
                  <span className='block font-medium group-hover:underline'>{label}</span>
                  {empty.length > 0 && <span className='block truncate text-sm text-amber-300'>{empty.length === 1 ? `${empty[0].label} kosong` : `${empty.length} belum diisi`}</span>}
                </span>
                {!empty.length && tab !== 'story' && <Check size={18} className='flex-shrink-0 text-green-300' aria-label='Lengkap' />}
                <ChevronRight size={18} className='flex-shrink-0 text-gray-500' aria-hidden='true' />
              </button>
            </li>
          );
        })}
      </ul>
      {!missing.length && onShare && (
        <button onClick={onShare} className='flex min-h-12 w-full items-center justify-center rounded-xl bg-pink-600 px-4 font-semibold text-white hover:bg-pink-500'>Bagikan undangan</button>
      )}
    </div>
  );
}
