'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { demoInvitation } from '@/lib/demoInvitation';
import type { EventCategory } from '@/lib/eventCategory';
import { useContoh } from '@/lib/templat/muat';
import { getTheme, temaUntuk } from '@/theme/registry';
import type { Product } from '@/types/interface';

/** Undangan contoh satu layar penuh, sama seperti yang dibuka tamu. `now` dari server, supaya isinya sama di server dan browser. */
export default function ThemeDemo({ name, category, backTo, now, asli }: { name: string; category: EventCategory; backTo: string; now: string; /** Tema sebelum menjadi kanvas, untuk scripts/templat */ asli?: boolean }) {
  const isi = useMemo(() => demoInvitation({ productName: name } as Product, category, new Date(now)), [name, category, now]);
  const { data, memuat } = useContoh(isi, asli);
  const Theme = asli ? getTheme(name)! : temaUntuk(data);
  if (asli && typeof window !== 'undefined') (window as unknown as { contoh: unknown }).contoh = data;
  return (
    <>
      <h1 className='sr-only'>Contoh undangan tema {name}</h1>
      {memuat ? <div className='min-h-dvh' aria-busy='true' /> : <Theme data={data} />}
      <Link
        href={backTo} aria-label='Kembali ke detail tema'
        className='fixed left-3 top-3 z-[100] flex h-11 w-11 items-center justify-center rounded-full border border-[#2f3a2a] bg-[#fffdf8] text-[#2f3a2a] shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600'
      >
        <ArrowLeft size={20} />
      </Link>
    </>
  );
}
