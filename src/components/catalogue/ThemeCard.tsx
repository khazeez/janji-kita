import type { ReactNode } from 'react';
import Link from 'next/link';
import ThemeCover from './ThemeCover';
import { themePackage } from '@/lib/packages';
import { formatPrice } from '@/lib/price';
import type { Product } from '@/types/interface';

/** Satu tema di daftar; `action` = tombol di atas sampulnya */
export default function ThemeCard({ theme, basePath, light, action }: { theme: Product; basePath: string; light?: boolean; action?: ReactNode }) {
  return (
    <li className='group relative'>
      <div className={light ? 'foto relative transition-transform duration-300 group-odd:-rotate-1 group-even:rotate-1 group-hover:rotate-0' : ''}>
        <div className={`aspect-[7/10] overflow-hidden ${light ? '' : 'rounded-xl'}`}>
          <ThemeCover src={theme.coverImage} name={theme.productName} />
        </div>
      </div>
      {action && <div className='absolute right-2 top-2 z-10'>{action}</div>}
      <h3 className='judul mt-4 text-2xl leading-tight font-semibold group-hover:underline'>
        {/* after: seluruh kartu bisa diklik */}
        <Link href={`${basePath}/${encodeURIComponent(theme.productName)}`} className='after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-pink-600'>
          {theme.productName}
        </Link>
      </h3>
      {theme.description && <p className={`mt-1 line-clamp-2 text-sm leading-relaxed ${light ? 'text-(--redup)' : 'text-gray-400'}`}>{theme.description}</p>}
      <p className='mt-1.5 text-sm font-medium'>{themePackage(theme.tier).name} · {formatPrice(themePackage(theme.tier).price)}</p>
    </li>
  );
}
