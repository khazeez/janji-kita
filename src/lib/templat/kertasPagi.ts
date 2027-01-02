import type { Dokumen } from '../dokumen';
import { penulis } from './bantu';

const TINTA = '#3b3a34', EMAS = '#9a7a3f', GADING = '#f8f3e8', LEMBAR = '#fffdf8', SAGE = '#5f6f52';
const { teks, bingkai, bentuk, blok, bagian } = penulis('kp', { huruf: 'klasik', warna: TINTA }, { huruf: 'tegas', warna: TINTA, aksen: SAGE });
const kecil = { huruf: 'tegas', ukuran: 3.2, renggang: 0.18, besar: true, warna: EMAS } as const;
const isi = { huruf: 'tegas', jarak: 1.65 } as const;
const garis = (y: number) => bentuk('garis', 43, y, 14, 0.25, { warna: EMAS, nama: 'Garis emas' });

export const kertasPagi: Dokumen = {
  versi: 1,
  bagian: [
    bagian('Pembuka', 200, { warna: GADING }, [
      bentuk('kotak', 5, 5, 90, 190, { garis: '#d9c9a3', tebalgaris: 0.25, nama: 'Garis tepi' }),
      teks('Undangan pernikahan', 20, 3.2, { ...kecil, nama: 'Keterangan' }),
      bingkai('lengkung', 24, 33, 52, 72, { nama: 'Foto pembuka', foto: { src: '/images/opt/imam81.webp', x: 50, y: 35, zoom: 1 } }),
      teks('Raka & Naya', 114, 11, { isian: 'nama', l: 84, x: 8, jarak: 1.15, nama: 'Nama' }),
      blok('tamu', 141, 14),
      blok('buka', 164, 13),
    ], { pembuka: true }),
    bagian('Salam', 150, { warna: GADING }, [
      teks('Dengan penuh syukur', 24, 3.2, { ...kecil, nama: 'Keterangan' }),
      teks('Kami akan menikah', 32, 8.4, { nama: 'Judul' }),
      garis(50),
      teks('Dengan bahagia kami mengundang Bapak, Ibu, dan teman-teman untuk hadir dan memberi doa restu di hari pernikahan kami.', 57, 4, { ...isi, x: 13, l: 74, nama: 'Salam' }),
      teks('Sabtu, 12 Juni 2027', 104, 6.4, { isian: 'tanggal', nama: 'Tanggal' }),
      blok('hitung', 118, 16),
    ]),
    bagian('Mempelai', 230, { warna: LEMBAR }, [
      bingkai('lengkung', 12, 22, 44, 60, { nama: 'Foto mempelai pria', foto: { src: '/images/groom.webp', x: 50, y: 20, zoom: 1 } }),
      teks('Raka Aditya', 87, 7.4, { isian: 'lengkap1', x: 12, l: 76, rata: 'kiri', nama: 'Nama mempelai pria' }),
      teks('Bapak Hendra & Ibu Lestari', 99, 3.8, { ...isi, isian: 'ortu1', x: 12, l: 70, rata: 'kiri', nama: 'Orang tua pria' }),
      bingkai('lengkung', 44, 126, 44, 60, { nama: 'Foto mempelai wanita', foto: { src: '/images/bride.webp', x: 50, y: 20, zoom: 1 } }),
      teks('Naya Kirana', 191, 7.4, { isian: 'lengkap2', x: 12, l: 76, rata: 'kanan', nama: 'Nama mempelai wanita' }),
      teks('Bapak Yusuf & Ibu Amalia', 203, 3.8, { ...isi, isian: 'ortu2', x: 18, l: 70, rata: 'kanan', nama: 'Orang tua wanita' }),
    ]),
    bagian('Acara', 210, { warna: GADING }, [
      teks('Waktu dan tempat', 22, 8.4, { nama: 'Judul' }),
      garis(39),
      blok('acara', 48, 124),
      blok('kalender', 181, 13),
    ]),
    bagian('Galeri', 190, { warna: LEMBAR }, [
      teks('Galeri', 20, 8.4, { nama: 'Judul' }),
      bingkai('kotak', 8, 40, 50, 66, { nama: 'Foto 1', foto: { src: '/images/opt/imam53.webp', x: 50, y: 40, zoom: 1 } }),
      bingkai('kotak', 61, 40, 31, 31, { nama: 'Foto 2', foto: { src: '/images/opt/imam73.webp', x: 50, y: 40, zoom: 1 } }),
      bingkai('kotak', 61, 74, 31, 32, { nama: 'Foto 3', foto: { src: '/images/opt/imam31.webp', x: 50, y: 40, zoom: 1 } }),
      bingkai('kotak', 8, 109, 84, 62, { nama: 'Foto 4', foto: { src: '/images/opt/imam22.webp', x: 50, y: 40, zoom: 1 } }),
    ]),
    bagian('Hadiah', 130, { warna: GADING }, [
      teks('Tanda kasih', 20, 8.4, { nama: 'Judul' }),
      garis(37),
      blok('hadiah', 44, 66),
    ]),
    bagian('RSVP dan penutup', 120, { warna: LEMBAR }, [
      teks('Kamu akan hadir?', 20, 8.4, { nama: 'Judul' }),
      blok('rsvp', 38, 13),
      teks('Sampai jumpa di hari bahagia kami', 70, 4, { ...isi, nama: 'Penutup' }),
      teks('Raka & Naya', 80, 8.4, { isian: 'nama', nama: 'Nama' }),
    ]),
  ],
};
