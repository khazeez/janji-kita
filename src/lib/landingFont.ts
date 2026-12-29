import { Courgette, Shantell_Sans } from 'next/font/google';
import '@/app/situs.css';

const isi = Shantell_Sans({ variable: '--font-isi', subsets: ['latin'] });
const judul = Courgette({ variable: '--font-judul', weight: '400', subsets: ['latin'] });

/** Halaman depan: sama dengan siteFont, tapi semua judulnya memakai Courgette. Dipisah supaya huruf judul yang lain tidak ikut diunduh. */
export const landingFont = `situs ${isi.variable} ${judul.variable} [--judul-besar:3rem]`;
