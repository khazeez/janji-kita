'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Search, X } from 'lucide-react';
import ThemeCard from './ThemeCard';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { useProducts } from '@/hooks/useData';
import { PACKAGE_LIST, packageFeatures, themePackage, type Tier } from '@/lib/packages';
import { formatPrice } from '@/lib/price';
import type { Product } from '@/types/interface';

/** Nama kategori di database → tulisan di layar */
export const segmentLabel = (segment: string) => ({ elegant: 'Elegan', rustic: 'Kertas & kriya' })[segment.toLowerCase()] || segment;

const LIGHT = {
  muted: 'text-(--redup)',
  field: 'coret bg-(--lembar) placeholder:text-(--redup)',
  chip: 'coret bg-(--lembar)',
  chipOn: 'coret bg-(--tinta) text-(--kertas)',
  skeleton: 'bg-(--tinta)/5',
  link: 'text-pink-700',
};
const DARK = {
  muted: 'text-gray-400',
  field: 'border-gray-700 bg-gray-800 placeholder:text-gray-400',
  chip: 'border-gray-700 text-gray-300 hover:border-gray-500',
  chipOn: 'border-pink-600 bg-pink-600 text-white',
  skeleton: 'bg-gray-800',
  link: 'text-pink-400',
};

/** Pencarian, kategori, dan daftar tema untuk katalog publik (`light`) dan dashboard */
export default function ThemeBrowser({ basePath, light = false, initialSegment = '', initialTier = '', action }: { basePath: string; initialSegment?: string; initialTier?: Tier | ''; light?: boolean; action?: (theme: Product) => ReactNode }) {
  const { data, error, isLoading, isValidating, mutate } = useProducts();
  const [segment, setSegment] = useState(initialSegment);
  const [search, setSearch] = useState('');
  const [tier, setTier] = useState<Tier | ''>(initialTier);
  const tone = light ? LIGHT : DARK;

  const themes = (data || []).filter(Boolean);
  // Kategori diambil dari data, jadi tidak ada filter yang selalu kosong
  const segments = ['', ...new Set(themes.map((t) => t.segmentation).filter(Boolean))];
  const query = search.trim().toLowerCase();
  const shown = themes.filter(
    (t) => (!segment || t.segmentation === segment) && (!tier || themePackage(t.tier).tier === tier) && [t.productName, t.segmentation, segmentLabel(t.segmentation || ''), t.description].some((text) => (text || '').toLowerCase().includes(query))
  );
  const grid = 'grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-10 xl:grid-cols-4';

  return (
    <div>
      <div className='mb-10 space-y-3'>
        <div className='flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
          <div role='group' aria-label='Kelas tema' className='grid grid-cols-4 gap-2'>
            {[null, ...PACKAGE_LIST].map((p) => (
              <button
                key={p?.tier || 'semua'} type='button' onClick={() => setTier(p?.tier || '')} aria-pressed={tier === (p?.tier || '')}
                className={`min-h-14 rounded-xl border px-2 text-sm font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-pink-600 sm:px-5 ${tier === (p?.tier || '') ? tone.chipOn : tone.chip}`}
              >
                {p ? p.name : 'Semua'}
                <span className='block text-xs font-medium'>{p ? `${p.price / 1000} rb` : 'kelas'}</span>
              </button>
            ))}
          </div>
          <div className='relative lg:w-72'>
            <Search size={18} aria-hidden='true' className={`absolute left-4 top-1/2 -translate-y-1/2 ${tone.muted}`} />
            <input
              type='text' placeholder='Coba: batik, komik, bunga' aria-label='Cari tema' value={search} onChange={(e) => setSearch(e.target.value)}
              className={`min-h-11 w-full rounded-full border pl-11 pr-11 text-sm focus:outline-2 focus:outline-pink-600 ${tone.field}`}
            />
            {search && (
              <button type='button' onClick={() => setSearch('')} aria-label='Hapus pencarian' className='absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center'>
                <X size={18} />
              </button>
            )}
          </div>
        </div>
        <div role='group' aria-label='Gaya tema' className='scrollbar-hide -mx-1 flex gap-2 overflow-x-auto p-1'>
          {segments.map((s) => (
            <button
              key={s} type='button' onClick={() => setSegment(s)} aria-pressed={segment === s}
              className={`min-h-11 flex-shrink-0 rounded-full border px-4 text-sm font-medium capitalize transition-colors focus-visible:outline-2 focus-visible:outline-pink-600 ${segment === s ? tone.chipOn : tone.chip}`}
            >
              {s ? segmentLabel(s) : 'Semua gaya'}
            </button>
          ))}
        </div>
      </div>

      {isLoading && !data ? (
        <div role='status' aria-label='Memuat tema' className={grid}>
          {Array.from({ length: 8 }, (_, i) => <div key={i} className={`aspect-[7/10] animate-pulse rounded-xl ${tone.skeleton}`} />)}
        </div>
      ) : error && !data ? (
        <LoadError light={light} message='Tema gagal dimuat.' busy={isValidating} onRetry={() => mutate()} />
      ) : !shown.length ? (
        <div role='status' className='py-20 text-center'>
          <p className='text-lg font-semibold'>Belum ada yang cocok</p>
          <button type='button' onClick={() => { setSegment(''); setSearch(''); setTier(''); }} className={`mt-2 min-h-11 font-medium underline underline-offset-4 ${tone.link}`}>
            Lihat semua tema lagi
          </button>
        </div>
      ) : (
        <div className='space-y-16'>
          {PACKAGE_LIST.map((p) => {
            const group = shown.filter((t) => themePackage(t.tier).tier === p.tier);
            return group.length > 0 && (
              <section key={p.tier} aria-labelledby={`kelas-${p.tier}`}>
                <div className='mb-6 border-b-2 border-current/20 pb-3'>
                  <h2 id={`kelas-${p.tier}`} className='judul flex flex-wrap items-baseline justify-between gap-x-4 text-4xl leading-tight'>
                    <span>Kelas {p.name}</span> <span className='text-2xl'>{formatPrice(p.price)}</span>
                  </h2>
                  <p className={`mt-1 text-sm leading-relaxed ${tone.muted}`}>{group.length} tema. {packageFeatures(p).join(' · ')}</p>
                </div>
                <ul className={grid}>
                  {group.map((theme) => (
                    <ThemeCard key={theme.productId} theme={theme} basePath={basePath} light={light} action={action?.(theme)} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
