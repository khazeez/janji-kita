import HalamanAturan from '@/components/layout/HalamanAturan';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata({ title: 'Kebijakan Privasi | JanjiKita', description: 'Data apa yang disimpan JanjiKita, untuk apa, dan siapa yang bisa melihatnya.', path: '/privasi' });

export default function Privasi() {
  return (
    <HalamanAturan
      judul='Kebijakan privasi' pengantar='Data apa yang kami simpan, untuk apa, dan siapa yang bisa melihatnya.'
      isi={[
        ['Data akunmu', ['Saat kamu masuk dengan Google, kami menerima nama, alamat email, dan foto profilmu. Data itu dipakai untuk mengenali akunmu.']],
        ['Isi undangan', ['Kami menyimpan isi undangan, foto, dan musik yang kamu unggah. Setelah aktif, siapa pun yang punya link-nya bisa melihat undanganmu, termasuk alamat acara dan nomor rekening kalau kamu mencantumkannya.']],
        ['Data tamu', ['Nama, nomor telepon, jawaban, ucapan, dan catatan check-in tamu disimpan untuk pemilik undangan. Penerima tamu yang memegang link check-in bisa melihat nama tamu, tetapi tidak nomor teleponnya.', 'Untuk mencegah kiriman beruntun di buku ucapan, kami menyimpan kode acak dari alamat internet pengirim. Alamat aslinya tidak disimpan.']],
        ['Pembayaran', ['Pembayaran diproses oleh penyedia pembayaran. Kami menyimpan nomor pesanan, jumlah, dan statusnya, bukan data rekening atau dompet digitalmu.']],
        ['Penyimpanan', ['Data disimpan di layanan awan yang kami pakai untuk menjalankan situs, database, dan foto. Kami tidak menjual datamu.', 'Di perangkatmu, kami menyimpan sesi masuk, pilihan mode terang atau gelap, dan cadangan perubahan yang belum sempat tersimpan.']],
        ['Menghapus data', ['Desain bisa kamu hapus dari dashboard, dan foto dari bagian Foto di editor. Untuk menghapus akun beserta seluruh datanya, hubungi kami.']],
      ]}
    />
  );
}
