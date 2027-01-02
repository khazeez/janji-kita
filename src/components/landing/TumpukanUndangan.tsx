'use client';

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react';

/** Nama template, cara membukanya, dan letak tombol di sampulnya (persen). Gambarnya dipotret dari /contoh/[nama]. */
const KARTU = [
  ['Bali', 'belah', 50, 23],
  ['Beludru', 'belah', 50, 69],
  ['Origami', 'lipat', 50, 69],
  ['Minang', 'belah', 50, 38],
  ['Gulungan', 'gulung', 50, 62],
  ['Shinobi', 'sabet', 50, 91],
] as const;
const N = KARTU.length;
const gambar = (nama: string, isi = '') => `/images/beranda/${nama.toLowerCase()}${isi}.webp`;
const tombol = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-(--teduh) focus-visible:outline-2 focus-visible:outline-pink-600';

/** Tumpukan undangan: yang depan diketuk, terbuka, isinya digulir, lalu bertukar dengan berikutnya. Geraknya di beranda.css. */
export default function TumpukanUndangan() {
  const [{ kini, lalu }, setPosisi] = useState({ kini: 0, lalu: -1 });
  const [jeda, setJeda] = useState(false);
  const [siap, setSiap] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  const seret = useRef<{ x: number; gerak: boolean } | null>(null);
  const pindah = (n: number) => setPosisi((p) => ({ kini: (p.kini + n + N) % N, lalu: p.kini }));

  // Gambar isi dan kartu belakang menyusul setelah halaman selesai dimuat
  useEffect(() => {
    const mulai = () => setSiap(true);
    if (document.readyState === 'complete') {
      const t = setTimeout(mulai);
      return () => clearTimeout(t);
    }
    window.addEventListener('load', mulai);
    return () => window.removeEventListener('load', mulai);
  }, []);

  const geser = (x: number) => wadah.current?.style.setProperty('--geser', `${x}px`);
  const lepas = (e: PointerEvent) => {
    const s = seret.current;
    seret.current = null;
    geser(0);
    wadah.current?.removeAttribute('data-geser');
    if (s?.gerak && e.type === 'pointerup' && Math.abs(e.clientX - s.x) > 45) pindah(e.clientX < s.x ? 1 : -1);
  };
  const nama = KARTU[kini][0];

  return (
    <div role='group' aria-label='Contoh undangan' className='min-w-0'>
      <div
        ref={wadah} data-jeda={jeda || undefined}
        className='tumpuk relative mx-auto h-[27rem] max-w-[36rem] touch-pan-y select-none sm:h-[32rem] lg:h-[34rem]'
        onPointerDown={(e) => { if (e.button === 0) seret.current = { x: e.clientX, gerak: false }; }}
        onPointerMove={(e) => {
          const s = seret.current;
          if (!s) return;
          const x = e.clientX - s.x;
          if (!s.gerak && Math.abs(x) > 8) {
            s.gerak = true;
            wadah.current?.setAttribute('data-geser', '');
            wadah.current?.setPointerCapture(e.pointerId);
          }
          if (s.gerak) geser(x);
        }}
        onPointerUp={lepas} onPointerCancel={lepas}
      >
        {KARTU.map(([judul, cara, kx, ky], i) => {
          const at = ((i - kini + N + N / 2) % N) - N / 2;
          const letak = at === 0 ? 'depan' : at === 1 ? 'kanan' : at === -1 ? 'kiri' : 'belakang';
          const sampul = <img src={gambar(judul)} alt='' width={440} height={904} draggable={false} decoding='async' fetchPriority={i === 0 ? 'high' : 'low'} />;
          return (
            <div key={judul} data-letak={letak} data-cara={cara} data-lalu={i === lalu || undefined} aria-hidden={at !== 0} className='kartu' onClick={Math.abs(at) === 1 ? () => pindah(at) : undefined}>
              <div className='kartu-dalam' style={{ '--i': Math.abs(at) } as CSSProperties}>
                {siap && (at === 0 || at === 1 || i === lalu) && (
                  <img
                    src={gambar(judul, '-isi')} alt='' width={440} height={4520} draggable={false} decoding='async' className='kartu-isi'
                    onLoad={(e) => e.currentTarget.closest('.kartu')?.setAttribute('data-termuat', '')}
                    onAnimationEnd={(e) => { if (at === 0 && e.animationName === 'k-gulir') pindah(1); }}
                  />
                )}
                {(Math.abs(at) < 2 || siap) && <><div className='kartu-sampul'>{sampul}</div><div className='kartu-sampul kartu-sampul-2'>{sampul}</div></>}
                <i className='kartu-ketuk' style={{ left: `${kx}%`, top: `${ky}%` }} />
              </div>
            </div>
          );
        })}
      </div>
      <div className='mt-3 flex items-center justify-center gap-1'>
        <button type='button' aria-label='Undangan sebelumnya' onClick={() => pindah(-1)} className={tombol}><ArrowLeft size={20} /></button>
        <Link href={`/catalogue/${nama}`} className='judul min-w-32 rounded py-1 text-center text-3xl underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-pink-600'>{nama}</Link>
        <button type='button' aria-label='Undangan berikutnya' onClick={() => pindah(1)} className={tombol}><ArrowRight size={20} /></button>
        <button type='button' aria-label={jeda ? 'Jalankan lagi' : 'Jeda'} onClick={() => setJeda(!jeda)} className={`${tombol} text-(--redup) motion-reduce:hidden`}>{jeda ? <Play size={18} /> : <Pause size={18} />}</button>
      </div>
    </div>
  );
}
