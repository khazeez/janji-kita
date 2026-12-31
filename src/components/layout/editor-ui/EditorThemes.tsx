'use client';

import { useState, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import ThemeCover from '@/components/catalogue/ThemeCover';
import { segmentLabel } from '@/components/catalogue/ThemeBrowser';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { useProducts } from '@/hooks/useData';
import { byTier, themePackage } from '@/lib/packages';
import { getTheme } from '@/theme/registry';
import type { Product } from '@/types/interface';

interface Props {
  /** Tema yang dipakai undangan */
  current?: string;
  /** Tema yang tampil di kanvas */
  shown?: string;
  onTry: (theme: Product) => void;
}

/** Ganti tema: langsung dicoba di kanvas dengan isi undangan sendiri */
function DaftarTema({ current, shown, onTry }: Props) {
  const { data, error, isValidating, mutate } = useProducts();
  const [segment, setSegment] = useState('');
  const themes = (data || []).filter((t) => t && getTheme(t.productName));
  const segments = ['', ...new Set(themes.map((t) => t.segmentation).filter(Boolean))];

  if (error && !data) return <LoadError message='Tema gagal dimuat.' busy={isValidating} onRetry={() => mutate()} />;
  return (
    <div className='space-y-5'>
      <div role='group' aria-label='Kategori tema' className='scrollbar-hide -mx-4 flex gap-5 overflow-x-auto px-4 md:-mx-5 md:px-5'>
        {segments.map((s) => (
          <button
            key={s} onClick={() => setSegment(s)} aria-pressed={segment === s}
            className={`min-h-11 flex-shrink-0 text-sm font-medium capitalize ${segment === s ? 'text-pink-400' : 'text-gray-400 hover:text-white'}`}
          >
            {s ? segmentLabel(s) : 'Semua'}
          </button>
        ))}
      </div>
      <ul className='grid grid-cols-2 gap-x-3 gap-y-4 sm:grid-cols-3 md:grid-cols-2'>
        {!data && Array.from({ length: 6 }, (_, i) => <li key={i} className='aspect-[7/10] animate-pulse rounded-xl bg-white/5' />)}
        {themes.filter((t) => !segment || t.segmentation === segment).sort(byTier).map((theme) => (
          <li key={theme.productId}>
            <button onClick={() => onTry(theme)} aria-pressed={theme.productId === shown} className='group w-full text-left'>
              <span className={`relative block aspect-[7/10] overflow-hidden rounded-xl border-2 ${theme.productId === shown ? 'border-pink-500' : 'border-transparent group-hover:border-white/30'}`}>
                <ThemeCover src={theme.coverImage} name={theme.productName} />
              </span>
              <span className='mt-1.5 flex min-h-6 items-center gap-1.5 text-sm font-semibold'>
                {theme.productName}
                <span className='text-xs font-medium text-gray-400'>{themePackage(theme.tier).name}</span>
                {theme.productId === current && (
                  <span className='flex items-center gap-1 text-xs font-medium text-green-300'><Check size={14} aria-hidden='true' /> Dipakai</span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Tema, lalu warna dan huruf untuk seluruh undangan */
export default function EditorThemes({ warna, ...props }: Partial<Props> & { warna: ReactNode }) {
  const bisaGanti = !!props.onTry; // hanya pemilik
  const [buka, setBuka] = useState<'tema' | 'warna'>(bisaGanti ? 'tema' : 'warna');
  return (
    <div className='space-y-5'>
      {bisaGanti && (
        <div role='group' aria-label='Yang diubah' className='flex gap-5'>
          {([['tema', 'Pilih tema'], ['warna', 'Warna dan huruf']] as const).map(([id, label]) => (
            <button key={id} onClick={() => setBuka(id)} aria-pressed={buka === id} className={`min-h-11 border-b-2 font-semibold ${buka === id ? 'border-pink-500 text-white' : 'border-transparent text-gray-400 hover:text-white'}`}>{label}</button>
          ))}
        </div>
      )}
      {buka === 'tema' ? <DaftarTema {...(props as Props)} /> : warna}
    </div>
  );
}
