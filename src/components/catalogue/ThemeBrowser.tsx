'use client';

import { useRef, useState, type ReactNode } from 'react';
import { Check, Search, X } from 'lucide-react';
import ThemeCard from './ThemeCard';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { useProducts } from '@/hooks/useData';
import { PACKAGE_LIST, packageFeatures, themePackage, type Tier } from '@/lib/packages';
import { formatPrice } from '@/lib/price';
import type { Product } from '@/types/interface';

/** Nama kategori di database → tulisan di layar */
export const segmentLabel = (segment: string) => ({ elegant: 'Elegan', rustic: 'Kertas & kriya' })[segment.toLowerCase()] || segment;

const LIGHT = {
  // Di HP hanya tombol kelas yang tetap terlihat; baris pencarian lewat ke balik menu atas
  bar: 'top-0 lg:top-16 -mx-5 border-b-2 border-(--tinta)/15 bg-(--kertas) px-5 pt-5 sm:-mx-8 sm:px-8 xl:mx-0 xl:px-0',
  muted: 'text-(--redup)',
  field: 'coret bg-(--lembar) placeholder:text-(--redup)',
  chip: 'coret bg-(--lembar)',
  chipOn: 'coret bg-(--tinta) text-(--kertas)',
  skeleton: 'bg-(--tinta)/5',
  link: 'text-pink-700',
};
const DARK = {
  bar: '-top-15 border-b border-gray-700 bg-gray-900 pt-3 lg:top-0',
  muted: 'text-gray-400',
  field: 'border-gray-700 bg-gray-800 placeholder:text-gray-400',
  chip: 'border-gray-700 text-gray-300 hover:border-gray-500',
  chipOn: 'border-pink-600 bg-pink-600 text-white',
  skeleton: 'bg-gray-800',
  link: 'text-pink-400',
};

// Tema yang paling menggambarkan kelasnya tampil lebih dulu
const LEAD = ['Origami', 'Pecel Lele', 'Jawa'];
const byLead = (a: Product, b: Product) => Number(LEAD.includes(b.productName)) - Number(LEAD.includes(a.productName));

/** Kartu lebar menutup sisa baris: 2 kolom di HP, 3 kolom di layar lebih besar */
function cardSpan(index: number, total: number) {
  const wideOnPhone = total % 2 === 1 && index === 0;
  const wide = (total % 3 !== 0 && index === 0) || (total % 3 === 1 && total > 1 && index === 2);
  return { wideOnPhone, wide };
}

/** Kelas, gaya, pencarian, dan daftar tema untuk katalog publik (`light`) dan dashboard */
export default function ThemeBrowser({ basePath, light = false, initialSegment = '', initialTier = '', action }: { basePath: string; initialSegment?: string; initialTier?: Tier | ''; light?: boolean; action?: (theme: Product) => ReactNode }) {
  const { data, error, isLoading, isValidating, mutate } = useProducts();
  const [segment, setSegment] = useState(initialSegment);
  const [search, setSearch] = useState('');
  const [tier, setTier] = useState<Tier | ''>(initialTier);
  const top = useRef<HTMLDivElement>(null);
  const tone = light ? LIGHT : DARK;

  const themes = (data || []).filter(Boolean);
  // Gaya diambil dari data, jadi tidak ada filter yang selalu kosong
  const segments = [...new Set(themes.map((t) => t.segmentation).filter(Boolean))];
  const query = search.trim().toLowerCase();
  const shown = themes.filter(
    (t) => (!segment || t.segmentation === segment) && (!tier || themePackage(t.tier).tier === tier) && [t.productName, t.segmentation, segmentLabel(t.segmentation || ''), t.description].some((text) => (text || '').toLowerCase().includes(query))
  );
  const grid = 'grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-7 sm:gap-y-11';

  // Barisnya menempel di atas: kalau sudah jauh digulir, hasil saringan dilihat dari awal lagi
  const pickTier = (next: Tier | '') => {
    setTier(next);
    if (top.current && top.current.getBoundingClientRect().top < 0) top.current.scrollIntoView();
  };

  return (
    <div>
      <div ref={top} className='scroll-mt-16' />
      <div className={`sticky z-20 mb-8 pb-3 lg:flex lg:flex-row-reverse lg:items-center lg:justify-between lg:gap-6 ${tone.bar}`}>
        <div className='mb-2 flex gap-2 lg:mb-0'>
          <select aria-label='Gaya tema' value={segment} onChange={(e) => setSegment(e.target.value)} className={`min-h-11 min-w-0 flex-1 rounded-full border px-3 text-sm font-medium capitalize focus:outline-2 focus:outline-pink-600 lg:w-44 lg:flex-none ${tone.field}`}>
            <option value=''>Semua gaya</option>
            {segments.map((s) => <option key={s} value={s}>{segmentLabel(s)}</option>)}
          </select>
          <div className='relative min-w-0 flex-1 lg:w-64 lg:flex-none'>
            <Search size={18} aria-hidden='true' className={`absolute left-3.5 top-1/2 -translate-y-1/2 ${tone.muted}`} />
            <input
              type='text' placeholder='Cari tema' aria-label='Cari tema' value={search} onChange={(e) => setSearch(e.target.value)}
              className={`min-h-11 w-full rounded-full border pl-10 pr-10 text-sm focus:outline-2 focus:outline-pink-600 ${tone.field}`}
            />
            {search && (
              <button type='button' onClick={() => setSearch('')} aria-label='Hapus pencarian' className='absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center'>
                <X size={18} />
              </button>
            )}
          </div>
        </div>
        <div role='group' aria-label='Kelas tema' className='grid grid-cols-4 gap-2 lg:flex'>
          {[null, ...PACKAGE_LIST].map((p) => {
            const value = p?.tier || '';
            return (
              <button
                key={value} type='button' onClick={() => pickTier(value)} aria-pressed={tier === value}
                className={`min-h-12 rounded-xl border px-1 text-sm font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-pink-600 lg:px-6 ${tier === value ? tone.chipOn : tone.chip}`}
              >
                {p ? p.name : 'Semua'}
                <span className='block text-xs font-medium'>{p ? `${p.price / 1000} rb` : 'kelas'}</span>
              </button>
            );
          })}
        </div>
      </div>

      {isLoading && !data ? (
        <div role='status' aria-label='Memuat tema' className={grid}>
          {Array.from({ length: 6 }, (_, i) => <div key={i} className={`aspect-[7/10] animate-pulse rounded-xl ${tone.skeleton}`} />)}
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
        <div className='space-y-20 lg:space-y-28'>
          {PACKAGE_LIST.map((p) => {
            const group = shown.filter((t) => themePackage(t.tier).tier === p.tier).sort(byLead);
            return group.length > 0 && (
              <section key={p.tier} aria-labelledby={`kelas-${p.tier}`} className='lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-12'>
                <div className='mb-7 lg:sticky lg:top-40 lg:mb-0 lg:self-start'>
                  <div className='flex items-baseline justify-between gap-4 lg:block'>
                    <h2 id={`kelas-${p.tier}`} className='judul text-4xl leading-tight lg:text-5xl'>{p.name}</h2>
                    <p className='judul text-2xl lg:mt-1 lg:text-3xl'>{formatPrice(p.price)}</p>
                  </div>
                  <p className={`mt-1 lg:mt-3 ${tone.muted}`}>{p.style}</p>
                  <ul className={`mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm lg:mt-5 lg:block lg:space-y-2 ${tone.muted}`}>
                    {packageFeatures(p).map((item) => (
                      <li key={item} className='flex gap-2'><Check size={16} className={`mt-0.5 flex-shrink-0 ${tone.link}`} aria-hidden='true' /> {item}</li>
                    ))}
                  </ul>
                </div>
                <ul className={grid}>
                  {group.map((theme, i) => (
                    <ThemeCard key={theme.productId} theme={theme} basePath={basePath} light={light} {...cardSpan(i, group.length)} action={action?.(theme)} />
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
