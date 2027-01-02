'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Pause, Play } from 'lucide-react';
import { smallCover } from '@/lib/themeCover';

/** Deretan template yang berjalan ke kiri tanpa putus. Isinya dua salinan: saat salinan pertama habis, posisinya kembali ke awal. */
export default function ThemeMarquee({ themes }: { themes: string[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false); // kursor, jari, atau fokus keyboard sedang di atasnya

  // Kecepatannya diubah pelan-pelan supaya tidak berhenti mendadak
  const easeTo = useCallback((target: number) => {
    cancelAnimationFrame(frameRef.current);
    const animation = trackRef.current?.getAnimations?.()[0];
    if (!animation) return;
    const from = animation.playbackRate;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 500);
      animation.playbackRate = from + (target - from) * (1 - (1 - t) ** 3);
      if (t < 1) frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => {
    easeTo(paused || held ? 0 : 1);
    return () => cancelAnimationFrame(frameRef.current);
  }, [paused, held, easeTo]);

  // Di luar layar benar-benar berhenti, supaya HP tidak bekerja untuk gambar yang tidak terlihat
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const wrap = wrapRef.current!;
    const observer = new IntersectionObserver(([entry]) => wrap.toggleAttribute('data-terlihat', entry.isIntersecting));
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  return (
    <div className='mt-4'>
      <div
        ref={wrapRef}
        className='tema-berjalan overflow-hidden pb-8 pt-6'
        onPointerEnter={(e) => e.pointerType === 'mouse' && setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onPointerDown={() => setHeld(true)}
        onPointerUp={(e) => e.pointerType !== 'mouse' && setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onFocus={(e) => e.target.matches(':focus-visible') && setHeld(true)}
        onBlur={(e) => {
          setHeld(false);
          e.currentTarget.scrollLeft = 0; // browser menggeser wadahnya saat berpindah dengan Tab
        }}
      >
        <div ref={trackRef} className='tema-jalur flex w-max'>
          {[false, true].map((copy) => (
            <ul key={String(copy)} aria-label={copy ? undefined : 'Contoh template'} aria-hidden={copy} className={`flex flex-shrink-0 ${copy ? 'tema-salinan' : ''}`}>
              {themes.map((name) => (
                <li key={name} className='group mr-6 w-[44vw] max-w-[212px] flex-shrink-0 sm:mr-9 sm:w-[212px]'>
                  <Link href={`/catalogue/${encodeURIComponent(name)}`} tabIndex={copy ? -1 : undefined} draggable={false} className='foto relative block transition-transform duration-300 group-odd:-rotate-2 group-even:translate-y-3 group-even:rotate-2 group-hover:-translate-y-1 group-hover:rotate-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-600'>
                    <img
                      src={smallCover(name)} alt='' width={360} height={514} loading='lazy' fetchPriority='low' decoding='async' draggable={false}
                      className='aspect-[7/10] w-full object-cover'
                    />
                    <span className='judul block pb-1 pt-3 text-center text-2xl'>{name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <div className='mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 xl:px-0'>
        <Link href='/catalogue' className='tombol inline-flex min-h-12 items-center bg-(--lembar) px-6 font-semibold'>Lihat semua template</Link>
        <button
          type='button' onClick={() => setPaused(!paused)}
          className='tema-jeda inline-flex min-h-11 items-center gap-2 rounded-full text-sm font-medium text-(--redup) hover:text-(--tinta) focus-visible:outline-2 focus-visible:outline-pink-600'
        >
          {paused ? <Play size={16} aria-hidden='true' /> : <Pause size={16} aria-hidden='true' />} {paused ? 'Jalankan lagi' : 'Jeda'}
        </button>
      </div>
    </div>
  );
}
