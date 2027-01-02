'use client';

import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';

export const butirMenu = 'flex min-h-11 w-full items-center gap-3 px-4 text-left text-sm hover:bg-gray-700 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pink-600';

const TEPI = 12;

/**
 * Tombol yang membuka daftar pilihan. Tertutup saat salah satunya dipilih, klik di luar, menggulir, atau Escape.
 * Letaknya dihitung dari tombolnya: selalu utuh di layar dan halamannya tidak ikut bergeser.
 */
export default function MenuKecil({ tombol, label, className, kanan, children }: { tombol: ReactNode; label?: string; className: string; kanan?: boolean; children: ReactNode }) {
  const [buka, setBuka] = useState(false);
  const pemicu = useRef<HTMLButtonElement>(null);
  const daftar = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = daftar.current;
    if (!buka || !el) return;
    const t = pemicu.current!.getBoundingClientRect();
    const lebar = document.documentElement.clientWidth;
    // Di HP, navigasi bawah tidak boleh tertutup
    const dasar = window.innerHeight - (window.matchMedia('(min-width: 1024px)').matches ? TEPI : 76);
    const kiri = kanan ? t.right - el.offsetWidth : t.left;
    const muatDiBawah = t.bottom + 6 + el.offsetHeight <= dasar;
    el.style.left = `${Math.max(TEPI, Math.min(kiri, lebar - el.offsetWidth - TEPI))}px`;
    el.style.top = `${Math.max(TEPI, muatDiBawah ? t.bottom + 6 : Math.min(t.top - 6, dasar) - el.offsetHeight)}px`;
    el.querySelector<HTMLElement>('a, button')?.focus({ preventScroll: true });
  }, [buka, kanan]);
  useEffect(() => {
    if (!buka) return;
    const tutup = () => setBuka(false);
    window.addEventListener('scroll', tutup, { capture: true, passive: true });
    window.addEventListener('resize', tutup);
    return () => { window.removeEventListener('scroll', tutup, { capture: true }); window.removeEventListener('resize', tutup); };
  }, [buka]);
  const tutup = () => { pemicu.current?.focus({ preventScroll: true }); setBuka(false); };
  const tekan = (e: KeyboardEvent) => {
    if (e.key === 'Escape') return tutup();
    if (e.key === 'Tab') return setBuka(false);
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const butir = [...daftar.current!.querySelectorAll<HTMLElement>('a, button')];
    const i = butir.indexOf(document.activeElement as HTMLElement) + (e.key === 'ArrowDown' ? 1 : -1);
    butir[(i + butir.length) % butir.length].focus({ preventScroll: true });
  };
  return (
    <div>
      <button ref={pemicu} type='button' onClick={() => setBuka(!buka)} aria-label={label} aria-expanded={buka} className={className}>{tombol}</button>
      {buka && (
        <>
          {/* Menangkap klik di luar, supaya tidak sekalian membuka yang ada di bawahnya */}
          <button type='button' tabIndex={-1} aria-hidden='true' onClick={() => setBuka(false)} className='fixed inset-0 z-[60] cursor-default' />
          <div ref={daftar} onClick={tutup} onKeyDown={tekan} className='fixed z-[61] w-56 rounded-xl border border-(--garis) bg-(--lembar) py-1 shadow-lg'>{children}</div>
        </>
      )}
    </div>
  );
}
