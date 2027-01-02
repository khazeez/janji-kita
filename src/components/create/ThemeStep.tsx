'use client';

import { Suspense, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { Check, Loader2, Plus } from 'lucide-react';
import ThemeCover from '@/components/catalogue/ThemeCover';
import { segmentLabel } from '@/components/catalogue/gaya';
import ThemePreview from '@/components/invitation/ThemePreview';
import { keTingkat, NAMA_TINGKAT } from '@/lib/tingkat';
import type { AllInvitationData, Product } from '@/types/interface';

const DESKTOP = '(min-width: 768px)';
const watchDesktop = (onChange: () => void) => {
  const query = matchMedia(DESKTOP);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

interface Props {
  themes: Product[];
  theme: Product;
  /** false = tema sudah dipilih di katalog, daftarnya disembunyikan */
  choosing: boolean;
  onChoosing: () => void;
  onChoose: (productId: string) => void;
  toData: (theme: Product) => AllInvitationData;
  submitting: boolean;
  error: string;
  onCreate: () => void;
}

/** Pratinjau selalu di tempatnya; yang bergerak hanya daftar temanya */
export default function ThemeStep({ themes, theme, choosing, onChoosing, onChoose, toData, submitting, error, onCreate }: Props) {
  const isDesktop = useSyncExternalStore(watchDesktop, () => matchMedia(DESKTOP).matches, () => true);
  const [segment, setSegment] = useState('');
  const segments = ['', ...new Set(themes.map((t) => t.segmentation).filter(Boolean))];
  const list = useRef<HTMLUListElement>(null);

  // Tema lama tetap tampil sampai kode tema barunya selesai diunduh
  const shown = useDeferredValue(theme);
  const isLoading = shown.productId !== theme.productId;
  const latestToData = useRef(toData);
  latestToData.current = toData;
  const preview = useMemo(
    () => <ThemePreview data={latestToData.current(shown)} fill={!isDesktop} />,
    [shown, isDesktop]
  );

  // Tema yang terpilih terlihat saat daftar dibuka atau disaring
  useEffect(() => {
    const box = list.current;
    const item = box?.querySelector<HTMLElement>("[aria-pressed='true']");
    if (!box) return;
    if (!item) {
      box.scrollTo(0, 0);
      return; // scrollTo mengembalikan Promise di Chrome baru, jangan sampai jadi nilai balik efek
    }
    const a = box.getBoundingClientRect();
    const b = item.getBoundingClientRect();
    box.scrollBy(b.left - a.left - (a.width - b.width) / 2, b.top - a.top - (a.height - b.height) / 2);
  }, [choosing, segment, isDesktop]);

  return (
    <div className='flex min-h-0 flex-1 flex-col-reverse md:flex-row md:gap-8 md:pb-4'>
      <section aria-label='Template' className='flex min-w-0 flex-shrink-0 flex-col border-t border-gray-700 md:min-h-0 md:flex-1 md:border-0'>
        {choosing && (
          <>
            <div role='group' aria-label='Gaya' className='scrollbar-hide flex flex-shrink-0 gap-2 overflow-x-auto px-4 pb-1 pt-3 md:px-1 md:pb-3 md:pt-1'>
              {segments.map((s) => (
                <button
                  key={s} onClick={() => setSegment(s)} aria-pressed={segment === s}
                  className={`min-h-11 flex-shrink-0 border-b-2 px-2 text-sm font-medium capitalize ${segment === s ? 'border-pink-600' : 'border-transparent text-gray-300 hover:text-white'}`}
                >
                  {s ? segmentLabel(s) : 'Semua'}
                </button>
              ))}
            </div>
            <ul
              ref={list}
              className='scrollbar-hide relative flex gap-3 overflow-x-auto overscroll-contain px-4 pt-2 md:grid md:min-h-0 md:flex-1 md:auto-rows-max md:grid-cols-3 md:gap-4 md:overflow-y-auto md:px-1 md:pb-4 lg:grid-cols-4'
            >
              {themes.filter((t) => !segment || t.segmentation === segment).map((item) => {
                const selected = item.productId === theme.productId;
                return (
                  <li key={item.productId} className='w-[72px] flex-shrink-0 md:w-auto'>
                    <button onClick={() => onChoose(item.productId)} aria-pressed={selected} className='group w-full text-left'>
                      <span className={`relative block aspect-[4/5] overflow-hidden rounded-xl border-[3px] md:aspect-[7/10] ${selected ? 'border-pink-500' : 'border-transparent group-hover:border-gray-500'}`}>
                        {item.productId === 'kosong' ? <span className='flex h-full items-center justify-center bg-(--lembar) text-pink-400'><Plus size={28} aria-hidden='true' /></span> : <ThemeCover src={item.coverImage} name={item.productName} className='object-top' />}
                        {selected && (
                          <span className='absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-pink-600 text-white'>
                            <Check size={16} aria-hidden='true' />
                          </span>
                        )}
                      </span>
                      <span className={`mt-1 block truncate text-xs md:text-sm ${selected ? 'font-semibold' : 'text-gray-300'}`}>{item.productName}</span>
                      <span className='block truncate text-xs text-gray-400'>{NAMA_TINGKAT[keTingkat(item.tier)]}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        )}

        <div className='flex-shrink-0 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 md:border-t md:border-gray-700 md:px-1 md:pb-0 md:pt-4'>
          {error && <p role='alert' className='mb-3 text-sm text-red-300'>{error}</p>}
          <div className={`flex justify-between gap-3 md:flex-row md:items-center ${choosing ? 'items-center' : 'flex-col'}`}>
            <div className='min-w-0'>
              <p className='truncate font-semibold'>{theme.productName}</p>
              <p className='text-sm text-gray-400'>{theme.productId === 'kosong' ? 'Semua elemen dari kamu' : NAMA_TINGKAT[keTingkat(theme.tier)]}</p>
            </div>
            <div className='flex flex-shrink-0 gap-2'>
              {!choosing && (
                <button onClick={onChoosing} className='min-h-12 flex-1 rounded-xl border border-gray-600 px-4 text-sm md:flex-none font-semibold hover:border-pink-500'>
                  Ganti template
                </button>
              )}
              <button
                onClick={onCreate} disabled={submitting}
                className='flex min-h-12 flex-1 items-center justify-center whitespace-nowrap gap-2 rounded-xl bg-pink-600 px-5 font-semibold text-white transition-colors hover:bg-pink-500 disabled:opacity-60 md:px-8'
              >
                {submitting && <Loader2 size={18} className='animate-spin' />}
                {submitting ? 'Membuat…' : 'Mulai menyusun'}
              </button>
            </div>
          </div>
          <p className='mt-2 text-xs text-gray-400 md:text-sm'>Menyusun desain tidak memakai kredit. Template lain ada di <Link href='/dashboard/catalogue' className='font-semibold underline underline-offset-2'>halaman Template</Link>.</p>
        </div>
      </section>

      <section aria-label='Pratinjau undangan' aria-busy={isLoading} className='relative min-h-0 flex-1 overflow-hidden md:w-[380px] md:flex-none'>
        <Suspense fallback={<Loader2 aria-label='Memuat pratinjau' className='absolute inset-0 m-auto h-8 w-8 animate-spin text-pink-500' />}>
          {preview}
        </Suspense>
        <p role='status' className='pointer-events-none absolute inset-x-0 top-4 z-10 flex justify-center'>
          {isLoading && (
            <span className='flex items-center gap-2 rounded-full bg-black/80 px-4 py-2 text-sm text-[#fff]'>
              <Loader2 size={16} className='animate-spin' aria-hidden='true' /> Memuat {theme.productName}…
            </span>
          )}
        </p>
      </section>
    </div>
  );
}
