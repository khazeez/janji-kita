import { Plus } from 'lucide-react';

const faqs = [
  {
    question: 'Tamu harus pasang aplikasi?',
    answer: 'Tidak. Undangan, konfirmasi hadir, dan QR-nya semua terbuka langsung di browser HP.',
  },
  {
    question: 'Kalau tamu lupa bawa QR?',
    answer: 'Cari saja namanya. Tamu yang belum ada di daftar pun bisa dicatat di tempat.',
  },
  {
    question: 'Kalau sinyal di gedung jelek?',
    answer:
      'Check-in tamu di daftar tetap tercatat di HP, lalu terkirim saat sinyal kembali. Syaratnya, buka halaman check-in sebelum acara mulai.',
  },
  {
    question: 'Seberapa akurat perkiraan porsinya?',
    answer:
      'Seakurat jawaban tamumu, jadi tetap anggap sebagai perkiraan. Yang belum menjawab juga kelihatan, tinggal kamu hubungi lagi.',
  },
  {
    question: 'Siapa saja yang bisa lihat daftar tamu?',
    answer:
      'Kamu lewat akunmu, dan penerima tamu lewat link check-in. Nomor telepon tamu tidak tampil di halaman check-in, dan link-nya bisa kamu ganti kapan saja.',
  },
  {
    question: 'Bayarnya kapan?',
    answer: 'Nanti, saat undangannya sudah pas dan mau disebar. Membuat undangan dan mencatat tamu gratis.',
  },
];

export default function FAQ({ items = faqs }: { items?: typeof faqs }) {
  return (
    <section id='faq' className='scroll-mt-16 bg-white px-5 py-16 text-[#2a0b26] sm:px-8 lg:py-28'>
      <div className='mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20'>
        <h2 className='judul text-balance text-4xl leading-[1.1] md:text-6xl'>Masih ada yang bikin ragu?</h2>
        <div className='divide-y divide-[#2a0b26]/10 border-y border-[#2a0b26]/10'>
          {items.map((f) => (
            <details key={f.question} className='group'>
              <summary className='flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden'>
                {f.question}
                <Plus size={22} aria-hidden='true' className='flex-shrink-0 text-pink-600 transition-transform group-open:rotate-45' />
              </summary>
              <p className='max-w-2xl pb-6 pr-8 leading-relaxed text-[#6b5566]'>{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
