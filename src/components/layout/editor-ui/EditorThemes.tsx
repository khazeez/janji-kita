'use client';

import { useState } from 'react';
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
export default function EditorThemes({ current, shown, onTry }: Props) {
  const { data, error, isValidating, mutate } = useProducts();
  const [segment, setSegment] = useState('');
  const themes = (data || []).filter((t) => t && getTheme(t.productName));
  const segments = ['', ...new Set(themes.map((t) => t.segmentation).filter(Boolean))];

  if (error && !data) return <LoadError message='Tema gagal dimuat.' busy={isValidating} onRetry={() => mutate()} />;
  return (
    <div className='space-y-5'>
      <p className='text-sm text-gray-300'>Klik tema untuk mencobanya. Isi undanganmu tidak berubah, dan tamu baru melihatnya setelah kamu pakai.</p>
      <div role='group' aria-label='Kategori tema' className='scrollbar-hide -mx-1 flex gap-2 overflow-x-auto p-1'>
        {segments.map((s) => (
          <button
            key={s} onClick={() => setSegment(s)} aria-pressed={segment === s}
            className={`min-h-11 flex-shrink-0 rounded-full border px-4 text-sm font-medium capitalize ${segment === s ? 'border-pink-600 bg-pink-600 text-white' : 'border-white/15 text-gray-300 hover:border-white/40'}`}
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
