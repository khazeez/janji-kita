'use client';

import { memo } from 'react';
import type { BagianKanvas, Elemen } from '@/lib/dokumen';
import Bagian from '@/kanvas/Bagian';
import ElemenKanvas from '@/kanvas/Elemen';
import { lb } from '@/kanvas/bentuk';
import type { IsiKanvas } from '@/kanvas/Fungsi';

const LEBAR = 390;
/** Gambar kecil satu bagian. Digambar seukuran HP lalu dikecilkan, jadi susunannya sama persis. */
export const MiniBagian = memo(function MiniBagian({ bagian, isi, lebar, tinggi }: { bagian: BagianKanvas; isi: IsiKanvas; lebar: number; tinggi?: number }) {
  const k = lebar / LEBAR;
  return (
    <span data-frame aria-hidden='true' inert className='pointer-events-none relative block overflow-hidden' style={{ width: lebar, height: tinggi ?? bagian.tinggi * 3.9 * k }}>
      <span className='kv block' style={{ width: LEBAR, transform: `scale(${k})`, transformOrigin: '0 0' }}><Bagian bagian={bagian} isi={isi} /></span>
    </span>
  );
});

/** Satu elemen memenuhi lebar wadahnya */
export const MiniElemen = ({ e, isi }: { e: Elemen; isi: IsiKanvas }) => {
  const k = 100 / Math.max(e.l, e.t);
  const [l, t] = [e.l * k, e.t * k];
  return (
    <span aria-hidden='true' className='kv pointer-events-none block w-full'>
      <span className='relative block' style={{ height: lb(100) }}><ElemenKanvas e={{ ...e, x: (100 - l) / 2, y: (100 - t) / 2, l, t }} isi={isi} /></span>
    </span>
  );
};
