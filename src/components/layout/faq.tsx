import Link from 'next/link';
import { ChevronDown } from 'lucide-react';

const faqs = [
  {
    question: 'Apakah tamu harus memasang aplikasi?',
    answer: 'Tidak. Tamu membuka undangan, mengisi konfirmasi, dan menunjukkan QR langsung dari browser HP.',
  },
  {
    question: 'Bagaimana kalau tamu lupa membawa QR?',
    answer: 'Penerima tamu bisa mencari namanya. Tamu yang tidak ada di daftar juga bisa dicatat di tempat.',
  },
  {
    question: 'Bagaimana kalau sinyal di gedung jelek?',
    answer:
      'Selama halaman check-in sudah terbuka, check-in tamu di daftar tetap tercatat di HP dan dikirim saat koneksi kembali. Buka halamannya sebelum acara mulai.',
  },
  {
    question: 'Seberapa akurat perkiraan porsinya?',
    answer:
      'Angkanya dihitung dari jawaban tamu, jadi anggap sebagai perkiraan. Kamu juga bisa melihat siapa yang belum menjawab untuk dihubungi lagi.',
  },
  {
    question: 'Siapa yang bisa melihat daftar tamu?',
    answer:
      'Kamu lewat akunmu, dan penerima tamu lewat link check-in. Nomor telepon tamu tidak tampil di halaman check-in, dan link-nya bisa kamu ganti kapan saja.',
  },
  {
    question: 'Kapan saya harus membayar?',
    answer: 'Membuat undangan dan mencatat tamu gratis. Kamu membayar saat mengaktifkan undangan supaya bisa dibagikan.',
  },
];

export default function FAQ() {
  return (
    <section id='faq' className='px-6 py-20 lg:py-28 text-white scroll-mt-16'>
      <div className='max-w-3xl mx-auto'>
        <h2 className='text-3xl md:text-5xl font-bold text-center'>Pertanyaan umum</h2>
        <div className='mt-12 divide-y divide-white/15 border-y border-white/15'>
          {faqs.map((f) => (
            <details key={f.question} className='group'>
              <summary className='flex items-center justify-between gap-4 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden font-semibold'>
                {f.question}
                <ChevronDown size={20} aria-hidden='true' className='flex-shrink-0 text-pink-400 transition-transform group-open:rotate-180' />
              </summary>
              <p className='pb-5 pr-8 text-white/70 leading-relaxed'>{f.answer}</p>
            </details>
          ))}
        </div>
        <div className='mt-16 text-center'>
          <p className='text-xl font-semibold'>Mulai dari daftar tamumu</p>
          <Link href='/sign-up' className='mt-5 inline-flex px-7 py-4 rounded-xl bg-pink-600 hover:bg-pink-500 font-semibold transition-colors'>
            Coba gratis
          </Link>
        </div>
      </div>
    </section>
  );
}
