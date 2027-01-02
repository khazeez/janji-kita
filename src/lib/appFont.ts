import { Instrument_Sans, Newsreader } from 'next/font/google';
import '@/app/situs.css';

const isi = Instrument_Sans({ variable: '--font-isi', subsets: ['latin'] });
const judul = Newsreader({ variable: '--font-judul', subsets: ['latin'], style: ['normal', 'italic'] });

/** Dashboard, buat undangan, dan editor. Dipisah dari siteFont supaya halaman publik tidak ikut mengunduh huruf ini. */
export const appFont = `aplikasi ${isi.variable} ${judul.variable}`;
