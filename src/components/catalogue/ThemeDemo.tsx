'use client';

import { useMemo, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { demoInvitation } from '@/lib/demoInvitation';
import type { EventCategory } from '@/lib/eventCategory';
import { getTheme } from '@/theme/registry';
import type { Product } from '@/types/interface';

/** Undangan contoh satu layar penuh, sama seperti yang dibuka tamu */
export default function ThemeDemo({ name, category, backTo }: { name: string; category: EventCategory; backTo: string }) {
  const data = useMemo(() => demoInvitation({ productName: name } as Product, category), [name, category]);
  // Contohnya memakai jam sekarang, jadi baru dipasang di browser
  const inBrowser = useSyncExternalStore(() => () => {}, () => true, () => false);
  const Theme = getTheme(name) || getTheme('Glasses')!;
  return (
    <>
      <h1 className='sr-only'>Contoh undangan tema {name}</h1>
      {inBrowser ? <Theme data={data} /> : <Loader2 aria-label='Memuat undangan' className='mx-auto my-[40vh] h-8 w-8 animate-spin text-pink-600' />}
      <Link
        href={backTo} aria-label='Kembali ke detail tema'
        className='fixed left-3 top-3 z-[100] flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#1d2b6b] bg-[#fffdf6] text-[#1d2b6b] shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600'
      >
        <ArrowLeft size={20} />
      </Link>
    </>
  );
}
