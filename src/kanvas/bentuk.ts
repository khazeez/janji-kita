import type { CSSProperties } from 'react';
import type { Bentuk } from '@/lib/dokumen';

const titik = (n: number, jari: (i: number) => number, putar = -90) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i * 360) / n + putar) * (Math.PI / 180);
    return `${(0.5 + Math.cos(a) * jari(i)).toFixed(4)} ${(0.5 + Math.sin(a) * jari(i)).toFixed(4)}`;
  });
const sudut = (t: string[]) => `M${t.join('L')}Z`;
const kelopak = () => {
  const t = titik(8, () => 0.4, -112.5);
  return `M${t[0]}${t.slice(1).concat(t[0]).map((p) => `A.158 .158 0 0 1 ${p}`).join('')}Z`;
};

/** Garis luar dalam kotak 1×1. Bentuk yang tidak ada di sini cukup memakai border-radius. */
export const JALUR: Partial<Record<Bentuk, string>> = {
  hati: 'M.5 .96C.16 .7 0 .5 0 .28C0 .12 .12 .03 .25 .03C.37 .03 .46 .1 .5 .2C.54 .1 .63 .03 .75 .03C.88 .03 1 .12 1 .28C1 .5 .84 .7 .5 .96Z',
  gumpal: 'M.52 .02C.72 -.02 .9 .1 .96 .3C1.03 .52 .97 .74 .82 .88C.66 1.02 .4 1.01 .22 .9C.05 .79 -.03 .58 .02 .38C.08 .17 .28 .06 .52 .02Z',
  bunga: kelopak(),
  segienam: 'M.25 0L.75 0L1 .5L.75 1L.25 1L0 .5Z',
  ketupat: 'M.5 0L1 .5L.5 1L0 .5Z',
  bintang: sudut(titik(10, (i) => (i % 2 ? 0.22 : 0.5))),
  segitiga: 'M.5 0L1 1L0 1Z',
};

export const lb = (n: number) => `calc(var(--lb) * ${n})`;
export function sudutBentuk(bentuk: Bentuk, radius?: number): CSSProperties['borderRadius'] {
  if (bentuk === 'bulat') return '50%';
  if (bentuk === 'lengkung') return '999px 999px 0 0';
  return radius ? lb(radius) : undefined;
}
