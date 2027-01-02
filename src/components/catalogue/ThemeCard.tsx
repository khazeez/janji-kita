import type { ReactNode } from 'react';
import Link from 'next/link';
import { Lock } from 'lucide-react';
import { NAMA_TINGKAT, keTingkat } from '@/lib/tingkat';
import type { Product } from '@/types/interface';
import ThemeCover from './ThemeCover';
import { segmentLabel } from './gaya';

/** Satu template di daftar; `action` = tombol di atas sampulnya */
export default function ThemeCard({ theme, basePath, status, action }: {
  theme: Product; basePath: string; status?: { bisa: boolean; label: string }; action?: ReactNode;
}) {
  return (
    <li className='group relative'>
      <div className='aspect-[7/10] overflow-hidden rounded-lg bg-(--teduh)'>
        <div className='h-full transition-transform duration-500 group-hover:scale-[1.03]'><ThemeCover src={theme.coverImage} name={theme.productName} /></div>
      </div>
      {action && <div className='absolute right-2 top-2 z-10'>{action}</div>}
      <h3 className='mt-3 font-semibold leading-snug'>
        {/* after: seluruh kartu bisa diklik */}
        <Link href={`${basePath}/${encodeURIComponent(theme.productName)}`} className='after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-pink-600'>{theme.productName}</Link>
      </h3>
      <p className='text-sm text-(--redup)'>{NAMA_TINGKAT[keTingkat(theme.tier)]}, {segmentLabel(theme.segmentation)}</p>
      {status && status.label !== NAMA_TINGKAT[keTingkat(theme.tier)] && (
        <p className={`mt-0.5 flex items-center gap-1.5 text-sm ${status.bisa ? 'font-semibold text-pink-700' : ''}`}>{!status.bisa && <Lock size={13} aria-label='Belum dimiliki' role='img' />}{status.label}</p>
      )}
    </li>
  );
}
