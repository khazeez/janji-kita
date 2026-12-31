import { Caveat, Cormorant_Garamond, Courier_Prime, Fredoka, Great_Vibes, Montserrat, Playfair_Display } from 'next/font/google';
import type { Huruf } from '@/lib/susunan';

// Hanya diunduh browser kalau ada tulisan yang memakainya
const sambung = Great_Vibes({ subsets: ['latin'], weight: '400', preload: false });
const tangan = Caveat({ subsets: ['latin'], preload: false });
const klasik = Playfair_Display({ subsets: ['latin'], preload: false });
const anggun = Cormorant_Garamond({ subsets: ['latin'], weight: ['400', '700'], preload: false });
const tegas = Montserrat({ subsets: ['latin'], preload: false });
const ceria = Fredoka({ subsets: ['latin'], preload: false });
const mesin = Courier_Prime({ subsets: ['latin'], weight: ['400', '700'], preload: false });

export const KELUARGA: Record<Huruf, string> = {
  tema: 'var(--f-display, var(--f-body)), serif',
  isi: 'var(--f-body), sans-serif',
  sambung: sambung.style.fontFamily,
  tangan: tangan.style.fontFamily,
  klasik: klasik.style.fontFamily,
  anggun: anggun.style.fontFamily,
  tegas: tegas.style.fontFamily,
  ceria: ceria.style.fontFamily,
  mesin: mesin.style.fontFamily,
};
export const NAMA_HURUF: Record<Huruf, string> = {
  tema: 'Judul tema', isi: 'Isi tema', sambung: 'Sambung', tangan: 'Tulisan tangan', klasik: 'Klasik', anggun: 'Anggun', tegas: 'Tegas', ceria: 'Ceria', mesin: 'Mesin ketik',
};
