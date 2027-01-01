'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { demoInvitation } from '@/lib/demoInvitation';
import type { EventCategory } from '@/lib/eventCategory';
import { getTheme } from '@/theme/registry';
import type { Product } from '@/types/interface';

/** Undangan contoh satu layar penuh, sama seperti yang dibuka tamu. `now` dari server, supaya isinya sama di server dan browser. */
export default function ThemeDemo({ name, category, backTo, now }: { name: string; category: EventCategory; backTo: string; now: string }) {
  const data = useMemo(() => demoInvitation({ productName: name } as Product, category, new Date(now)), [name, category, now]);
  const Theme = getTheme(name) || getTheme('Glasses')!;
  return (
    <>
      <h1 className='sr-only'>Contoh undangan tema {name}</h1>
      <Theme data={data} />
      <Link
        href={backTo} aria-label='Kembali ke detail tema'
        className='fixed left-3 top-3 z-[100] flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#1d2b6b] bg-[#fffdf6] text-[#1d2b6b] shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600'
      >
        <ArrowLeft size={20} />
      </Link>
    </>
  );
}
