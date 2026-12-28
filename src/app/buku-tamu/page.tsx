import type { Metadata } from 'next';
import Link from 'next/link';
import QRCode from 'qrcode';
import { pageMetadata } from '@/lib/site';
import { siteFont } from '@/lib/siteFont';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import FAQ from '@/components/layout/faq';
import Price from '@/components/landing/Price';
import GreetingDemo from '@/components/greeting/GreetingDemo';
import CheckinDemo from '@/components/guestbook/CheckinDemo';
import WhatsAppFloating from '@/components/WhatsAppFloating';

export const metadata: Metadata = pageMetadata({
  title: 'Buku Tamu Digital dengan QR & Layar Sapa | JanjiKita',
  description: 'Buku tamu digital untuk pernikahan dan acara lain. Tamu menunjukkan QR lalu masuk, namanya tampil di layar, dan rekapnya jadi Excel. Sudah termasuk di undangan.',
  path: '/buku-tamu',
});

const GUESTS = [
  { name: 'Rina Wijaya', group: 'Kantor', pax: 2, code: 'RINA7KWJYA' },
  { name: 'Hendra Gunawan', group: 'Keluarga', pax: 4, code: 'HNDR4GUNWN' },
  { name: 'Dewi Lestari', group: 'Teman SMA', pax: 1, code: 'DEWX2LSTRQ' },
  { name: 'Ahmad Setiawan', group: 'Tetangga', pax: 3, code: 'AHMD3STWNZ' },
  { name: 'Maya Anggraini', group: 'Kantor', pax: 2, code: 'MAYA6ANGRN' },
  { name: 'Yusuf Hidayat', group: 'Keluarga', pax: 5, code: 'YSFH8DAYAT' },
];

const STAGES = [
  {
    title: 'Sebelum acara',
    points: ['Sudah punya daftar tamu di Excel? Unggah saja, nggak usah ketik ulang.', 'Tiap tamu dapat undangan dan QR dengan namanya sendiri.', 'Kirim lewat WhatsApp. Pesannya sudah kami siapkan, kamu nggak perlu mikir kata-katanya.'],
  },
  {
    title: 'Di hari H',
    points: ['Kirim satu link ke sepupu yang jaga meja tamu. Dia nggak perlu bikin akun.', 'Tamunya ramai? Buka di beberapa HP sekaligus, daftarnya tetap sama.', 'QR yang sudah pernah dipakai langsung ketahuan.', 'Nama tamu muncul besar di layar dekat pintu.'],
  },
  {
    title: 'Setelah acara',
    points: ['Akhirnya bisa duduk. Buka daftarnya, lihat siapa saja yang datang.', 'Unduh rekapnya sebagai Excel, buat kenang-kenangan atau buat Ibu.', 'Kirim terima kasih, dan nggak ada nama yang kelewat.'],
  },
];

const REPORT = [
  ['Rina Wijaya', 'Kantor', '2', '11.08'],
  ['Hendra Gunawan', 'Keluarga', '4', '11.21'],
  ['Dewi Lestari', 'Teman SMA', '1', '11.24'],
  ['Pak Slamet', 'Tamu tambahan', '2', '11.30'],
];

const QUESTIONS = [
  { question: 'Perlu beli alat khusus?', answer: 'Nggak perlu. HP yang ada kameranya sudah cukup buat memindai QR tamu.' },
  { question: 'Kalau ada yang lupa bawa QR?', answer: 'Cari saja namanya, lalu check-in seperti biasa. Kalau namanya belum ada di daftar, catat langsung di tempat.' },
  { question: 'Kalau sinyal di gedung jelek?', answer: 'Tamu yang ada di daftar tetap bisa check-in. Catatannya disimpan di HP, lalu terkirim begitu sinyal balik. Yang penting, buka halaman check-in sebelum acara mulai. Khusus mencatat tamu tambahan, tetap butuh sinyal.' },
  { question: 'Layar sapanya butuh apa?', answer: 'Cukup TV atau laptop yang punya browser dan internet. Buka link layar sapa dari dashboard, lalu tekan Layar penuh.' },
  { question: 'Kalau satu QR dipakai dua kali?', answer: 'Ketahuan. Di HP penerima tamu tertulis bahwa tamu itu sudah masuk, jam berapa, dan datang berapa orang.' },
  { question: 'Nomor telepon tamu aman?', answer: 'Penerima tamu nggak bisa melihatnya di halaman check-in. Link-nya juga bisa kamu ganti kapan saja.' },
];

export default async function GuestbookPage() {
  const guests = await Promise.all(
    GUESTS.map(async (g) => ({ ...g, qr: await QRCode.toString(g.code, { type: 'svg', margin: 0, color: { dark: '#1d2b6b', light: '#0000' } }) }))
  );
  return (
    <div className={siteFont}>
      <Navbar />
      <main>
        <section className='kertas-kotak overflow-hidden px-5 pb-20 pt-24 sm:px-8 lg:pb-24 lg:pt-28'>
          <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1fr)_540px]'>
            <div>
              <h1 className='judul text-balance text-5xl leading-[1.05] sm:text-6xl xl:text-[4.25rem]'>Tamunya disambut, <span className='stabilo'>bukan disuruh antre.</span></h1>
              <p className='mt-5 max-w-md text-lg leading-relaxed text-(--redup)'>
                Rina baru sampai, QR-nya sudah siap di HP. Coba kamu yang jaga meja tamunya: pindai, isi datang berapa orang, lalu persilakan masuk.
              </p>
              <Link href='/create' className='mt-8 inline-flex min-h-14 items-center tombol bg-pink-600 px-8 text-lg font-semibold text-white transition-colors hover:bg-pink-700'>
                Bikin undangan gratis
              </Link>
              <p className='mt-4 max-w-md text-(--redup)'>
                Buku tamu digital ini sudah termasuk di undangan. <strong className='stabilo font-semibold text-(--tinta)'>Nggak ada biaya tambahan.</strong>
              </p>
            </div>
            <CheckinDemo guests={guests} />
          </div>
        </section>

        <section className='px-5 py-20 sm:px-8 lg:py-28'>
          <div className='mx-auto max-w-6xl'>
            <h2 className='judul max-w-3xl text-balance text-4xl leading-[1.1] md:text-6xl'>Kamu urus bahagianya, daftar tamunya biar kami</h2>
            <div className='mt-12 grid gap-8 md:grid-cols-3'>
              {STAGES.map((stage) => (
                <div key={stage.title} className='coret bg-(--lembar) p-6 even:rotate-1 odd:-rotate-1'>
                  <h3 className='judul text-3xl text-pink-700'>{stage.title}</h3>
                  <ul className='mt-4 space-y-3 leading-relaxed text-(--redup)'>
                    {stage.points.map((point) => <li key={point}>{point}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className='kertas-kuning overflow-hidden px-5 py-20 sm:px-8 lg:py-28'>
          <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.5fr]'>
            <div>
              <h2 className='judul text-balance text-4xl leading-[1.1] md:text-6xl'>Siapa yang nggak senang disapa namanya?</h2>
              <p className='mt-5 max-w-md text-lg leading-relaxed text-(--redup)'>
                Bu Rina masuk, dan beberapa detik kemudian namanya tampil besar di layar dekat pintu. Cukup pakai TV atau laptop. Coba ketik namamu.
              </p>
            </div>
            <GreetingDemo />
          </div>
        </section>

        <section className='kertas-garis overflow-hidden px-5 py-20 sm:px-8 lg:py-28'>
          <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.25fr]'>
            <div>
              <h2 className='judul text-balance text-4xl leading-[1.1] md:text-6xl'>“Eh, Pak Slamet kemarin datang nggak, ya?”</h2>
              <p className='mt-5 max-w-md text-lg leading-relaxed text-(--redup)'>
                Datang, jam 11.30, berdua. Semuanya tercatat, termasuk tamu yang namanya baru ditulis di tempat.
              </p>
            </div>
            <div className='relative'>
              <div aria-hidden='true' className='absolute inset-0 translate-y-3 rotate-2 border-2 border-(--tinta)/50 bg-(--lembar)' />
              <div className='kertas-asli relative overflow-hidden border-2 border-(--tinta) bg-(--lembar)'>
                <table className='w-full text-left text-sm sm:text-base'>
                  <caption className='sr-only'>Contoh rekap tamu</caption>
                  <thead className='bg-[#cdebc9]'>
                    <tr>{['Nama', 'Grup', 'Orang', 'Jam'].map((h) => <th key={h} scope='col' className='px-3 py-3 font-semibold sm:px-5'>{h}</th>)}</tr>
                  </thead>
                  <tbody className='divide-y divide-(--tinta)/30'>
                    {REPORT.map((row) => (
                      <tr key={row[0]}>{row.map((cell, i) => <td key={i} className={`px-3 py-4 tabular-nums sm:px-5 ${i ? 'text-(--redup)' : 'font-semibold'}`}>{cell}</td>)}</tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        <Price />
        <FAQ items={QUESTIONS} />
      </main>
      <Footer />
      <WhatsAppFloating />
    </div>
  );
}
