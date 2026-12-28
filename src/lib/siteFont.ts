import { Mynerve, Shantell_Sans } from 'next/font/google';
import '@/app/situs.css';

const isi = Shantell_Sans({ variable: '--font-isi', subsets: ['latin'] });
const judul = Mynerve({ variable: '--font-judul', weight: '400', subsets: ['latin'] });

/** Huruf dan gaya "coretan di kertas" untuk halaman publik */
export const siteFont = `situs ${isi.variable} ${judul.variable}`;

/** Dashboard, buat undangan, dan editor: warna dan judulnya sama, tapi isinya memakai huruf biasa supaya mudah dibaca */
export const appFont = `aplikasi ${isi.variable} ${judul.variable}`;
