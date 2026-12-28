import { Mynerve, Shantell_Sans } from 'next/font/google';
import '@/app/situs.css';

const isi = Shantell_Sans({ variable: '--font-isi', subsets: ['latin'] });
const judul = Mynerve({ variable: '--font-judul', weight: '400', subsets: ['latin'] });

/** Huruf dan gaya "coretan di kertas" untuk halaman publik. Dashboard dan tema undangan tidak ikut berubah. */
export const siteFont = `situs ${isi.variable} ${judul.variable}`;
