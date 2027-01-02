'use client';

import { useState, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { useAkun, useCurrentUser, useProducts } from '@/hooks/useData';
import { keTingkat, menurutTingkat, NAMA_TINGKAT, TINGKAT, type Tingkat } from '@/lib/tingkat';
import type { Product } from '@/types/interface';
import { segmentLabel } from './gaya';
import { statusTemplate } from './statusTemplate';
import ThemeCard from './ThemeCard';

const TENTANG: Record<Tingkat, string> = {
  bronze: 'Langsung bisa dipakai semua orang.',
  silver: 'Dibeli satu per satu. Satu template sudah membuka semua hiasan dan animasi Premium Bronze.',
  gold: 'Dibeli satu per satu. Satu template sudah membuka semua hiasan dan animasi sampai Premium Silver.',
  platinum: 'Dibeli satu per satu. Satu template sudah membuka semua hiasan dan animasi.',
};
const isian = 'min-h-11 rounded-lg border border-(--garis) bg-(--lembar) text-sm focus:outline-2 focus:outline-pink-600';

/** Saringan dan daftar template untuk katalog publik dan dashboard. `milik`: hanya yang sudah bisa dipakai. */
export default function ThemeBrowser({ basePath, initialSegment = '', initialTier = '', milik, action }: {
  basePath: string; initialSegment?: string; initialTier?: Tingkat | ''; milik?: boolean; action?: (theme: Product) => ReactNode;
}) {
  const { data, error, isLoading, isValidating, mutate } = useProducts();
  const { data: user } = useCurrentUser();
  const { data: akun } = useAkun(!!user);
  const [segment, setSegment] = useState(initialSegment);
  const [search, setSearch] = useState('');
  const [tier, setTier] = useState<Tingkat | ''>(initialTier);

  const themes = (data || []).filter((t) => t && (!milik || statusTemplate(t, akun).bisa)).sort(menurutTingkat);
  // Gaya diambil dari data, jadi tidak ada saringan yang selalu kosong
  const segments = [...new Set(themes.map((t) => t.segmentation).filter(Boolean))].sort();
  const query = search.trim().toLowerCase();
  const shown = themes.filter(
    (t) => (!segment || t.segmentation === segment) && (!tier || keTingkat(t.tier) === tier) && [t.productName, t.segmentation, segmentLabel(t.segmentation), t.description].some((text) => (text || '').toLowerCase().includes(query))
  );
  const grid = 'grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-4 xl:grid-cols-5';

  return (
    <div>
      <div className='mb-10 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between'>
        <div role='group' aria-label='Tingkat template' className='scrollbar-hide -mx-5 flex gap-6 overflow-x-auto px-5 lg:mx-0 lg:px-0'>
          {(['', ...TINGKAT] as const).map((t) => (
            <button key={t} type='button' onClick={() => setTier(t)} aria-pressed={tier === t} className={`min-h-11 flex-shrink-0 whitespace-nowrap border-b-2 font-semibold focus-visible:outline-2 focus-visible:outline-pink-600 ${tier === t ? 'border-pink-600' : 'border-transparent text-(--redup) hover:text-(--tinta)'}`}>{t ? NAMA_TINGKAT[t] : 'Semua'}</button>
          ))}
        </div>
        <div className='flex gap-2'>
          <select aria-label='Gaya' value={segment} onChange={(e) => setSegment(e.target.value)} className={`${isian} min-w-0 flex-1 px-3 capitalize lg:w-44 lg:flex-none`}>
            <option value=''>Semua gaya</option>
            {segments.map((s) => <option key={s} value={s}>{segmentLabel(s)}</option>)}
          </select>
          <div className='relative min-w-0 flex-1 lg:w-56 lg:flex-none'>
            <Search size={17} aria-hidden='true' className='absolute left-3.5 top-1/2 -translate-y-1/2 text-(--redup)' />
            <input type='text' placeholder='Cari template' aria-label='Cari template' value={search} onChange={(e) => setSearch(e.target.value)} className={`${isian} w-full pl-10 placeholder:text-(--redup) ${search ? 'pr-10' : 'pr-2'}`} />
            {search && <button type='button' onClick={() => setSearch('')} aria-label='Hapus pencarian' className='absolute right-0 top-0 flex h-11 w-11 items-center justify-center'><X size={17} /></button>}
          </div>
        </div>
      </div>

      {isLoading && !data ? (
        <div role='status' aria-label='Memuat template' className={grid}>{Array.from({ length: 8 }, (_, i) => <div key={i} className='aspect-[7/10] animate-pulse rounded-lg bg-(--teduh)' />)}</div>
      ) : error && !data ? (
        <LoadError message='Template gagal dimuat.' busy={isValidating} onRetry={() => mutate()} />
      ) : !shown.length ? (
        <div role='status' className='py-16 text-center'>
          <p className='text-lg font-semibold'>Belum ada yang cocok</p>
          <button type='button' onClick={() => { setSegment(''); setSearch(''); setTier(''); }} className='mt-2 min-h-11 font-medium text-pink-700 underline underline-offset-4'>Hapus saringan</button>
        </div>
      ) : (
        <div className='space-y-16'>
          {TINGKAT.map((t) => {
            const group = shown.filter((x) => keTingkat(x.tier) === t);
            return group.length > 0 && (
              <section key={t} aria-labelledby={`tingkat-${t}`}>
                <h2 id={`tingkat-${t}`} className='judul text-3xl leading-tight'>{NAMA_TINGKAT[t]}</h2>
                <p className='mb-6 mt-1 text-(--redup)'>{TENTANG[t]}</p>
                <ul className={grid}>
                  {group.map((theme) => <ThemeCard key={theme.productId} theme={theme} basePath={basePath} status={statusTemplate(theme, akun)} action={action?.(theme)} />)}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
