import { Plus } from 'lucide-react';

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
    <section id='faq' className='scroll-mt-16 bg-white px-5 py-20 text-[#2a0b26] sm:px-8 lg:py-28'>
      <div className='mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20'>
        <h2 className='text-4xl font-bold leading-[1.1] tracking-tight md:text-5xl'>Yang sering ditanyakan</h2>
        <div className='divide-y-2 divide-[#2a0b26]/10 border-y-2 border-[#2a0b26]/10'>
          {faqs.map((f) => (
            <details key={f.question} className='group'>
              <summary className='flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden'>
                {f.question}
                <Plus size={22} aria-hidden='true' className='flex-shrink-0 text-pink-600 transition-transform group-open:rotate-45' />
              </summary>
              <p className='max-w-2xl pb-6 pr-8 leading-relaxed text-[#5d4358]'>{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
