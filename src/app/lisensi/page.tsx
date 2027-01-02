import HalamanAturan from '@/components/layout/HalamanAturan';
import { pageMetadata } from '@/lib/site';

export const metadata = pageMetadata({ title: 'Lisensi Template dan Aset | JanjiKita', description: 'Yang boleh dan tidak boleh dilakukan dengan template dan aset JanjiKita.', path: '/lisensi' });

export default function Lisensi() {
  return (
    <HalamanAturan
      judul='Lisensi template dan aset' pengantar='Yang boleh dan tidak boleh dilakukan dengan template dan aset di JanjiKita.'
      isi={[
        ['Yang boleh', ['Memakai template yang kamu miliki dan aset yang terbuka di akunmu untuk undangan acaramu sendiri, keluarga, atau teman, sebanyak apa pun.', 'Mengubah warna, tata letak, dan isinya, serta menggabungkan aset dengan template lain.']],
        ['Yang tidak boleh', ['Menjual, membagikan, atau mengunggah ulang template dan aset sebagai berkas lepas.', 'Memakai akun JanjiKita untuk menjual jasa pembuatan undangan kepada klien. Lisensi komersial belum tersedia.']],
        ['Akses aset', ['Akses aset mengikuti tingkat template tertinggi yang kamu miliki, dan berlaku selama template itu ada di akunmu. Aset di desain yang sudah jadi tidak hilang.']],
        ['Karya pihak lain', ['Sebagian hiasan berasal dari karya domain publik dan karya berlisensi bebas. Hak atas karya itu tetap mengikuti lisensi aslinya.']],
      ]}
    />
  );
}
