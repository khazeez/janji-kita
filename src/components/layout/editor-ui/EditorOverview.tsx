'use client';

import { Check, ChevronRight } from 'lucide-react';
import type { Missing } from '@/lib/completeness';

interface Props {
  missing: Missing[];
  isNew: boolean;
  onOpen: (tab: Missing['tab'], field?: string) => void;
  /** Hanya untuk pemilik */
  onShare?: () => void;
}

const PARTS: { tab: Missing['tab']; label: string }[] = [
  { tab: 'basic', label: 'Nama dan foto' },
  { tab: 'event', label: 'Lokasi acara' },
  { tab: 'gallery', label: 'Galeri foto' },
  { tab: 'gift', label: 'Hadiah' },
];

/** Undangan sudah jadi sejak awal; daftar ini menunjukkan data yang masih kosong */
export default function EditorOverview({ missing, isNew, onOpen, onShare }: Props) {
  return (
    <div className='space-y-6'>
      <p className='text-sm text-gray-300'>
        {isNew && 'Undanganmu sudah jadi, tinggal dilengkapi. '}
        {missing.length
          ? `Masih ada ${missing.length} yang kosong. Yang kosong tidak tampil di undangan, jadi isi yang perlu saja.`
          : 'Semua sudah terisi. Tinggal dibagikan!'}
      </p>
      {PARTS.map(({ tab, label }) => {
        const empty = missing.filter((m) => m.tab === tab);
        return (
          <section key={tab}>
            <button onClick={() => onOpen(tab)} className='flex min-h-11 w-full items-center gap-2 text-left font-semibold hover:underline'>
              <span className='flex-1'>{label}</span>
              {empty.length
                ? <span className='text-sm font-medium text-amber-300'>{empty.length} kosong</span>
                : <span className='flex items-center gap-1 text-sm font-medium text-green-300'><Check size={16} aria-hidden='true' /> Lengkap</span>}
            </button>
            {!!empty.length && (
              <ul className='mt-1 divide-y divide-white/10 rounded-2xl border border-white/10'>
                {empty.map((m) => (
                  <li key={m.field}>
                    <button onClick={() => onOpen(tab, m.field)} className='flex min-h-12 w-full items-center gap-3 px-4 py-2 text-left text-sm hover:bg-white/5'>
                      <span className='flex-1'>{m.label}</span>
                      <ChevronRight size={16} className='flex-shrink-0 text-gray-500' aria-hidden='true' />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
      {!missing.length && onShare && (
        <button onClick={onShare} className='flex min-h-12 w-full items-center justify-center rounded-xl bg-pink-600 px-4 font-semibold text-white hover:bg-pink-500'>
          Bagikan undangan
        </button>
      )}
    </div>
  );
}
