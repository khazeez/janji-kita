import type { Metadata } from 'next';
import Link from 'next/link';
import QRCode from 'qrcode';
import { siteFont } from '@/lib/siteFont';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import FAQ from '@/components/layout/faq';
import Price from '@/components/landing/Price';
import GreetingDemo from '@/components/greeting/GreetingDemo';
import CheckinDemo from '@/components/guestbook/CheckinDemo';
import WhatsAppFloating from '@/components/WhatsAppFloating';

export const metadata: Metadata = {
  title: 'Buku tamu digital - JanjiKita',
  description: 'Pindai QR tamu dari HP, cari nama yang lupa bawa QR, lalu unduh rekap kedatangan sebagai Excel. Sudah termasuk di undangan JanjiKita.',
};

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
    points: ['Masukkan tamu satu per satu, atau sekaligus dari Excel.', 'Tiap tamu dapat link dan QR dengan namanya sendiri.', 'Kirim undangannya lewat WhatsApp, pesannya sudah disiapkan.'],
  },
  {
    title: 'Di hari H',
    points: ['Bagikan satu link check-in ke penerima tamu. Mereka tidak perlu akun.', 'Buka di beberapa HP sekaligus, daftarnya tetap sama.', 'QR yang sudah dipakai langsung ketahuan.', 'Nama tamu muncul di layar sapa.'],
  },
  {
    title: 'Setelah acara',
    points: ['Lihat siapa yang datang dan berapa orang yang dibawa.', 'Unduh rekapnya sebagai Excel.', 'Tinggal kirim ucapan terima kasih.'],
  },
];

const REPORT = [
  ['Rina Wijaya', 'Kantor', '2', '11.08'],
  ['Hendra Gunawan', 'Keluarga', '4', '11.21'],
  ['Dewi Lestari', 'Teman SMA', '1', '11.24'],
  ['Pak Slamet', 'Tamu tambahan', '2', '11.30'],
];

const QUESTIONS = [
  { question: 'Perlu beli alat khusus?', answer: 'Tidak. HP dengan kamera dan browser sudah cukup untuk memindai QR tamu.' },
  { question: 'Kalau tamu lupa bawa QR?', answer: 'Cari namanya, lalu check-in seperti biasa. Kalau namanya belum ada di daftar, catat langsung di tempat.' },
  { question: 'Kalau sinyal di gedung jelek?', answer: 'Check-in tamu di daftar tetap tercatat di HP, lalu terkirim saat sinyal kembali. Syaratnya, buka halaman check-in sebelum acara mulai. Mencatat tamu tambahan tetap butuh sinyal.' },
  { question: 'Layar sapa butuh apa?', answer: 'Cukup TV atau laptop yang bisa membuka browser dan terhubung ke internet. Buka link layar sapa dari dashboard, lalu tekan Layar penuh.' },
  { question: 'Kalau QR yang sama dipindai dua kali?', answer: 'Penerima tamu akan melihat bahwa tamu itu sudah masuk, lengkap dengan jam dan jumlah orangnya.' },
  { question: 'Apakah nomor telepon tamu aman?', answer: 'Nomor telepon tidak ditampilkan di halaman check-in. Link-nya juga bisa kamu ganti kapan saja.' },
];

export default async function GuestbookPage() {
  const guests = await Promise.all(
    GUESTS.map(async (g) => ({ ...g, qr: await QRCode.toString(g.code, { type: 'svg', margin: 0, color: { dark: '#2a0b26', light: '#0000' } }) }))
  );
  return (
    <div className={siteFont}>
      <Navbar />
      <main className='text-[#2a0b26]'>
        <section className='overflow-hidden bg-[#fde0cc] px-5 pb-20 pt-24 sm:px-8 lg:pb-24 lg:pt-28'>
          <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-12 lg:grid-cols-[minmax(0,1fr)_540px]'>
            <div>
              <h1 className='judul text-balance text-5xl leading-[1.05] sm:text-6xl xl:text-[4.25rem]'>Tamu datang, langsung tercatat.</h1>
              <p className='mt-5 max-w-md text-lg leading-relaxed text-[#5a4455]'>
                Buku tamu digital di HP penerima tamu. Pindai QR, isi datang berapa orang, lalu persilakan masuk. Coba sendiri di contoh ini.
              </p>
              <Link href='/create' className='mt-8 inline-flex min-h-14 items-center rounded-xl bg-pink-600 px-8 text-lg font-semibold text-white transition-colors hover:bg-pink-700'>
                Buat undangan gratis
              </Link>
              <p className='mt-4 max-w-md text-[#5a4455]'>
                Sudah termasuk di undangan. <strong className='font-semibold text-[#2a0b26]'>Tidak ada biaya tambahan.</strong>
              </p>
            </div>
            <CheckinDemo guests={guests} />
          </div>
        </section>

        <section className='bg-white px-5 py-20 sm:px-8 lg:py-28'>
          <div className='mx-auto max-w-6xl'>
            <h2 className='judul max-w-3xl text-balance text-4xl leading-[1.1] md:text-6xl'>Dari daftar nama sampai ucapan terima kasih</h2>
            <div className='mt-12 grid gap-x-12 gap-y-12 md:grid-cols-3'>
              {STAGES.map((stage) => (
                <div key={stage.title} className='border-t-4 border-pink-600 pt-5'>
                  <h3 className='judul text-3xl'>{stage.title}</h3>
                  <ul className='mt-4 space-y-3 leading-relaxed text-[#6b5566]'>
                    {stage.points.map((point) => <li key={point}>{point}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className='overflow-hidden bg-[#ffe8b3] px-5 py-20 sm:px-8 lg:py-28'>
          <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.5fr]'>
            <div>
              <h2 className='judul text-balance text-4xl leading-[1.1] md:text-6xl'>Disapa dengan nama sendiri</h2>
              <p className='mt-5 max-w-md text-lg leading-relaxed text-[#5a4455]'>
                Pasang TV atau laptop di dekat pintu. Beberapa detik setelah tamu check-in, namanya muncul sebesar layar.
              </p>
            </div>
            <GreetingDemo />
          </div>
        </section>

        <section className='overflow-hidden bg-pink-100 px-5 py-20 sm:px-8 lg:py-28'>
          <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.25fr]'>
            <div>
              <h2 className='judul text-balance text-4xl leading-[1.1] md:text-6xl'>Siapa saja yang datang? Buka Excel-nya.</h2>
              <p className='mt-5 max-w-md text-lg leading-relaxed text-[#5a4455]'>
                Nama, grup, jumlah orang, dan jam datang tersusun rapi. Tamu yang dicatat di tempat juga ikut masuk.
              </p>
            </div>
            <div className='relative'>
              <div aria-hidden='true' className='absolute inset-0 translate-y-3 rotate-2 rounded-2xl bg-pink-300' />
              <div className='relative overflow-hidden rounded-2xl bg-white shadow-[0_30px_60px_-24px_rgba(42,11,38,.45)]'>
                <table className='w-full text-left text-sm sm:text-base'>
                  <caption className='sr-only'>Contoh rekap tamu</caption>
                  <thead className='bg-[#1d6f42] text-white'>
                    <tr>{['Nama', 'Grup', 'Orang', 'Jam'].map((h) => <th key={h} scope='col' className='px-3 py-3 font-semibold sm:px-5'>{h}</th>)}</tr>
                  </thead>
                  <tbody className='divide-y divide-[#2a0b26]/10'>
                    {REPORT.map((row) => (
                      <tr key={row[0]}>{row.map((cell, i) => <td key={i} className={`px-3 py-4 tabular-nums sm:px-5 ${i ? 'text-[#6b5566]' : 'font-semibold'}`}>{cell}</td>)}</tr>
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
