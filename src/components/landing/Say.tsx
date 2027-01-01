import type { CSSProperties } from 'react';
import Doodle from '@/components/coretan/Doodle';

export type Line = { by: 'Kinan' | 'Baskara'; text: string; mood?: 'bingung' | 'kaget' | 'senang' };

const MOODS = { bingung: 'kusut', kaget: 'sorak', senang: 'hati' } as const;

/** Obrolan Kinan (kiri) dan Baskara (kanan). Di dalam cerita, balonnya masuk mengikuti guliran; di pembuka langsung tampil. */
export default function Say({ lines, still }: { lines: Line[]; still?: boolean }) {
  return (
    <div className='max-w-md space-y-4'>
      {lines.map(({ by, text, mood }) => {
        const right = by === 'Baskara';
        const motion = still ? undefined : ({ '--gerak': right ? 'dari-kanan' : 'dari-kiri', '--dari': '6%', '--sampai': '22%' } as CSSProperties);
        return (
          <div key={text} style={motion} className={`flex items-end gap-3 ${right ? 'flex-row-reverse' : ''} ${still ? '' : 'gerak'}`}>
            <div className='relative w-16 flex-shrink-0 text-center'>
              <img src={`/images/tokoh/${by.toLowerCase()}.webp`} alt='' width={176} height={176} loading={still ? undefined : 'lazy'} decoding='async' className={`aspect-square w-full rounded-full border-2 border-(--tinta) object-cover ${right ? 'bg-[#cfe3ff]' : 'bg-[#ffdce7]'}`} />
              {mood && <Doodle name={MOODS[mood]} className={`absolute -top-4 h-6 w-8 text-pink-600 ${right ? '-left-3 -rotate-12' : '-right-3 rotate-12'}`} />}
              <span className='mt-0.5 block text-xs font-semibold text-(--redup)'>{by}</span>
            </div>
            <p className={`relative mb-5 min-w-0 coret bg-(--lembar) px-4 py-2.5 text-lg leading-snug ${right ? 'mr-1' : 'ml-1'}`}>
              <svg aria-hidden='true' viewBox='0 0 14 16' className={`absolute bottom-2.5 h-4 w-3.5 ${right ? '-right-3.5 -scale-x-100' : '-left-3.5'}`}>
                <path d='M15 1 1 13l14 2' fill='var(--lembar)' stroke='var(--tinta)' strokeWidth='2' strokeLinejoin='round' />
              </svg>
              {text}
            </p>
          </div>
        );
      })}
    </div>
  );
}
