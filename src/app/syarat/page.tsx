import HalamanAturan from '@/components/layout/HalamanAturan';
import { KEBIJAKAN } from '@/lib/kebijakan';
import { PACKAGES } from '@/lib/packages';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata({ title: 'Syarat dan Ketentuan | JanjiKita', description: 'Aturan memakai JanjiKita: akun, template, kredit, masa aktif undangan, dan pembayaran.', path: '/syarat' });

export default function Syarat() {
  return (
    <HalamanAturan
      judul='Syarat dan ketentuan' pengantar='Dengan memakai JanjiKita, kamu setuju dengan aturan di halaman ini.'
      isi={[
        ['Akun', ['Kamu masuk dengan akun Google. Jaga akses ke akun itu, karena siapa pun yang masuk dengannya bisa mengubah undanganmu.']],
        ['Desain dan isi undangan', ['Foto, tulisan, dan data yang kamu masukkan tetap milikmu. Pastikan kamu berhak memakainya, termasuk foto orang lain, musik, dan data tamu.', 'Undangan tidak boleh dipakai untuk menipu, menyamar sebagai orang lain, atau memuat isi yang melanggar hukum. Undangan seperti itu bisa kami tutup.']],
        ['Template', ['Template berbayar dibeli satu per satu dan sekali bayar. Membeli satu template tidak membuka template lain. Template yang kamu beli bisa dipakai untuk desain sebanyak apa pun di akunmu.']],
        ['Kredit dan masa aktif', [
          `Mengaktifkan satu undangan baru memakai satu kredit. Undangan aktif ${KEBIJAKAN.bulanTerbit} bulan sejak diaktifkan. Mengubah undangan yang masih aktif tidak memakai kredit.`,
          `Akun baru mendapat ${KEBIJAKAN.kreditGratis} kredit gratis, satu kali untuk tiap akun. Undangan dari kredit gratis memuat sampai ${PACKAGES.silver.maxGuests} tamu. Kredit berbayar tidak kedaluwarsa.`,
          'Setelah masa aktifnya habis, link undangan tertutup untuk tamu, tetapi desainnya tetap tersimpan di akunmu. Kredit tidak kembali kalau undangan yang sudah diaktifkan dihapus.',
        ]],
        ['Pembayaran', ['Pembayaran memakai QRIS lewat penyedia pembayaran. Template, kredit, atau perpanjangan masuk ke akunmu setelah pembayaran dikonfirmasi. Kalau sudah membayar tetapi belum masuk, hubungi kami dan sertakan nomor pesanannya.']],
        ['Undangan dari paket lama', ['Undangan yang sudah diaktifkan dengan paket lama tetap berjalan sesuai masa aktif dan fitur yang dibeli waktu itu.']],
      ]}
    />
  );
}
