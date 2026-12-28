import { Figtree, Hedvig_Letters_Serif } from 'next/font/google';

const isi = Figtree({ variable: '--font-isi', subsets: ['latin'] });
const judul = Hedvig_Letters_Serif({ variable: '--font-judul', weight: '400', subsets: ['latin'] });

/** Huruf beranda dan katalog publik. Dashboard dan tema undangan tidak ikut berubah. */
export const siteFont = `situs ${isi.variable} ${judul.variable}`;
