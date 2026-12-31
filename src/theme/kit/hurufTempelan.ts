import { Caveat, Great_Vibes, Playfair_Display } from 'next/font/google';

// Hanya diunduh browser kalau ada teks yang memakainya
const sambung = Great_Vibes({ subsets: ['latin'], weight: '400', preload: false });
const tangan = Caveat({ subsets: ['latin'], preload: false });
const klasik = Playfair_Display({ subsets: ['latin'], preload: false });

export const KELUARGA = {
  tema: 'var(--f-display, var(--f-body)), serif',
  isi: 'var(--f-body), sans-serif',
  sambung: sambung.style.fontFamily,
  tangan: tangan.style.fontFamily,
  klasik: klasik.style.fontFamily,
};
