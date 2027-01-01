'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export const DECK = ['Origami', 'Beludru', 'Bali', 'Gulungan', 'Minang', 'Shinobi'];

/** Tempat tiap undangan dihitung dari yang di depan: 0 depan, ±1 di samping, sisanya di dalam amplop */
const PLACES: Record<string, string> = {
  '0': 'translate3d(0, 0, 0)',
  '-1': 'translate3d(-40%, -1%, 0) rotate(-10deg) scale(0.76)',
  '1': 'translate3d(40%, -1%, 0) rotate(10deg) scale(0.76)',
  dalam: 'translate3d(0, 8%, 0) scale(0.5)',
};

const arrow =
  'flex h-12 w-12 items-center justify-center coret bg-(--lembar) transition-transform hover:-rotate-6 focus-visible:outline-2 focus-visible:outline-pink-600';

/** Undangan yang keluar dari amplop */
export default function InvitationDeck({ theme, onTheme }: {
  theme: string;
  onTheme: (theme: string) => void;
}) {
  const [touched, setTouched] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const index = DECK.indexOf(theme);
  const auto = !touched;

  // Berganti sendiri sampai pengunjung ikut memilih
  useEffect(() => {
    if (!auto || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => {
      const top = box.current?.getBoundingClientRect();
      if (!document.hidden && top && top.bottom > 0 && top.top < window.innerHeight) onTheme(DECK[(index + 1) % DECK.length]);
    }, 4200);
    return () => clearInterval(timer);
  }, [auto, index, onTheme]);

  // Sampul yang belum terlihat menyusul setelah halaman selesai dimuat
  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 1800);
    return () => clearTimeout(timer);
  }, []);

  const pick = (by: number) => {
    setTouched(true);
    onTheme(DECK[(index + by + DECK.length) % DECK.length]);
  };

  // Digeser dengan jari: undangan mengikuti jari lewat --geser, tanpa render ulang
  const slide = (x: number) => box.current?.style.setProperty('--geser', `${x}px`);
  const end = (e: React.PointerEvent) => {
    const start = drag.current;
    drag.current = null;
    box.current?.removeAttribute('data-geser');
    slide(0);
    if (start?.moved && Math.abs(e.clientX - start.x) > 50) pick(e.clientX < start.x ? 1 : -1);
  };

  return (
    <div className='min-w-0'>
      <div
        ref={box}
        className='tumpukan relative mx-auto h-[540px] max-w-[540px] touch-pan-y select-none lg:h-[580px]'
        onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY, moved: false }; }}
        onPointerMove={(e) => {
          const start = drag.current;
          if (!start) return;
          const x = e.clientX - start.x;
          if (!start.moved && Math.abs(x) > 8 && Math.abs(x) > Math.abs(e.clientY - start.y)) {
            start.moved = true;
            setTouched(true);
            box.current?.setAttribute('data-geser', '');
            box.current?.setPointerCapture(e.pointerId);
          }
          if (start.moved) slide(x);
        }}
        onPointerUp={end} onPointerCancel={end}
      >
        {/* Bagian dalam amplop */}
        <svg aria-hidden='true' viewBox='0 0 460 260' preserveAspectRatio='none' className='absolute bottom-0 left-1/2 h-[42%] w-[92%] max-w-[460px] -translate-x-1/2 overflow-visible' stroke='#1d2b6b' strokeWidth='2.5' strokeLinejoin='round'>
          <path vectorEffect='non-scaling-stroke' fill='#f7b3cb' d='M4 92 222 4q8-3 16 0l218 88-2 164H6Z' />
        </svg>

        {DECK.map((name, i) => {
          const half = DECK.length / 2;
          const at = ((i - index + DECK.length + half) % DECK.length) - half;
          const side = Math.abs(at) === 1;
          const front = at === 0;
          return (
            <div
              key={name} onClick={side ? () => pick(at) : undefined} aria-hidden={!front}
              className={`undangan absolute left-1/2 top-0 h-[86%] aspect-[360/740] ${front ? 'z-30' : side ? 'z-10 cursor-pointer' : 'z-0'}`}
              style={{ transform: PLACES[at] || PLACES.dalam }}
            >
              <div className='undangan-naik h-full' style={{ animationDelay: `${front ? 0.1 : 0.3}s` }}>
                <div className={`relative h-full overflow-hidden rounded-xl border-[5px] border-[#fff] bg-[#fff] shadow-[0_14px_28px_-12px_rgba(29,43,107,.55)] ${front ? 'undangan-depan' : ''}`}>
                  {(front || side || loaded) && (
                    <img
                      src={`/images/contoh/${name.toLowerCase()}.webp`} width={440} height={904} draggable={false}
                      alt={front ? `Contoh undangan digital tema ${name}` : ''} fetchPriority={i === 0 ? 'high' : 'low'} decoding='async'
                      className='h-full w-full rounded-lg object-cover'
                    />
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Bagian depan amplop: di depan undangan samping, di belakang undangan utama */}
        <svg aria-hidden='true' viewBox='0 0 460 170' preserveAspectRatio='none' className='pointer-events-none absolute bottom-0 left-1/2 z-20 h-[27.5%] w-[92%] max-w-[460px] -translate-x-1/2 overflow-visible' fill='#ffdce7' stroke='#1d2b6b' strokeWidth='2.5' strokeLinejoin='round' strokeLinecap='round'>
          <path vectorEffect='non-scaling-stroke' d='M4 2 220 96q10 4 20 0L456 2l-2 164q-224 5-448 1Z' />
          <path vectorEffect='non-scaling-stroke' fill='none' d='M8 165 168 74M452 165 292 74' />
        </svg>

      </div>

      <div className='mt-4 flex items-center justify-center gap-3'>
        <button type='button' aria-label='Tema sebelumnya' onClick={() => pick(-1)} className={arrow}><ArrowLeft size={20} /></button>
        <p role={auto ? undefined : 'status'} className='judul min-w-36 text-center text-2xl'>{theme}</p>
        <button type='button' aria-label='Tema berikutnya' onClick={() => pick(1)} className={arrow}><ArrowRight size={20} /></button>
      </div>
    </div>
  );
}
