import type { Dokumen } from '../dokumen';
import { penulis } from './bantu';

const HIJAU = '#2f3d2e', SAGE = '#cfd8c4', MUDA = '#eef1e8', KREM = '#fbf7ee', TERAKOTA = '#a4553a';
const { teks, bingkai, bentuk, aset, blok, bagian } = penulis('ts', { huruf: 'anggun', warna: HIJAU }, { huruf: 'tegas', warna: HIJAU, aksen: TERAKOTA });
const isi = { huruf: 'tegas', jarak: 1.65 } as const;
// Gambarnya dirancang untuk pojok kanan atas
const pojok = { kananAtas: (l: number) => aset('buket-katolik', 101 - l, -1, l, l * 0.993, { nama: 'Bunga kanan atas' }), kiriBawah: (l: number, tinggi: number) => aset('buket-katolik', -1, tinggi + 1 - l * 0.993, l, l * 0.993, { putar: 180, nama: 'Bunga kiri bawah' }) };

export const tamanSore: Dokumen = {
  versi: 1,
  bagian: [
    bagian('Pembuka', 200, { warna: SAGE, warna2: MUDA }, [
      pojok.kananAtas(56), pojok.kiriBawah(56, 200),
      bingkai('bulat', 21, 40, 58, 58, { garis: KREM, tebalgaris: 1.4, nama: 'Foto pembuka', foto: { src: '/images/opt/imam73.webp', x: 50, y: 35, zoom: 1 } }),
      teks('Raka & Naya', 104, 14, { isian: 'nama', huruf: 'sambung', l: 90, x: 5, jarak: 1.1, nama: 'Nama' }),
      blok('tamu', 126, 14),
      blok('buka', 147, 13),
    ], { pembuka: true }),
    bagian('Salam', 140, { warna: KREM }, [
      teks('Dengan senang hati', 22, 10, { tebal: 700, nama: 'Judul' }),
      teks('kami mengundang keluarga dan teman-teman untuk merayakan hari kami bersama.', 40, 4, { ...isi, x: 14, l: 72, nama: 'Salam' }),
      teks('Sabtu, 12 Juni 2027', 74, 7, { isian: 'tanggal', tebal: 700, nama: 'Tanggal' }),
      teks('Masjid Al-Ikhlas', 86, 4.2, { ...isi, isian: 'tempat', nama: 'Tempat' }),
      blok('hitung', 102, 16),
    ]),
    bagian('Mempelai', 245, { warna: MUDA }, [
      bingkai('gumpal', 20, 20, 60, 62, { nama: 'Foto mempelai pria', foto: { src: '/images/groom.webp', x: 50, y: 20, zoom: 1 } }),
      teks('Raka Aditya', 87, 9, { isian: 'lengkap1', tebal: 700, nama: 'Nama mempelai pria' }),
      teks('Bapak Hendra & Ibu Lestari', 100, 3.8, { ...isi, isian: 'ortu1', nama: 'Orang tua pria' }),
      teks('&', 113, 14, { huruf: 'sambung', warna: TERAKOTA, nama: 'Dan' }),
      bingkai('gumpal', 20, 138, 60, 62, { nama: 'Foto mempelai wanita', foto: { src: '/images/bride.webp', x: 50, y: 20, zoom: 1 } }),
      teks('Naya Kirana', 205, 9, { isian: 'lengkap2', tebal: 700, nama: 'Nama mempelai wanita' }),
      teks('Bapak Yusuf & Ibu Amalia', 218, 3.8, { ...isi, isian: 'ortu2', nama: 'Orang tua wanita' }),
    ]),
    bagian('Acara', 225, { warna: KREM }, [
      bentuk('lengkung', 6, 18, 88, 190, { warna: MUDA, nama: 'Alas' }),
      teks('Acara', 36, 10, { tebal: 700, nama: 'Judul' }),
      blok('acara', 55, 124),
      blok('kalender', 186, 13),
    ]),
    bagian('Galeri', 190, { warna: MUDA }, [
      teks('Beberapa cerita', 18, 10, { tebal: 700, nama: 'Judul' }),
      bingkai('polaroid', 9, 42, 44, 52, { putar: -5, nama: 'Foto 1', foto: { src: '/images/opt/imam81.webp', x: 50, y: 35, zoom: 1 } }),
      bingkai('polaroid', 48, 62, 44, 52, { putar: 4, nama: 'Foto 2', foto: { src: '/images/opt/imam53.webp', x: 50, y: 35, zoom: 1 } }),
      bingkai('polaroid', 16, 112, 48, 56, { putar: -2, nama: 'Foto 3', foto: { src: '/images/opt/imam31.webp', x: 50, y: 35, zoom: 1 } }),
    ]),
    bagian('Hadiah', 125, { warna: KREM }, [
      teks('Tanda kasih', 18, 10, { tebal: 700, nama: 'Judul' }),
      blok('hadiah', 38, 66),
    ]),
    bagian('RSVP dan penutup', 150, { warna: MUDA, warna2: SAGE }, [
      teks('Kabari kami, ya', 22, 10, { tebal: 700, nama: 'Judul' }),
      teks('Isi kehadiran dan tinggalkan ucapan.', 38, 4, { ...isi, nama: 'Keterangan' }),
      blok('rsvp', 50, 13),
      teks('Sampai jumpa', 84, 4.4, { ...isi, nama: 'Penutup' }),
      teks('Raka & Naya', 91, 12, { isian: 'nama', huruf: 'sambung', nama: 'Nama' }),
    ]),
  ],
};
