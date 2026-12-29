import { Plus } from 'lucide-react';
import SectionHead from '@/components/landing/SectionHead';
import JsonLd from '@/components/seo/JsonLd';

const faqs = [
  {
    question: 'Tamunya harus pasang aplikasi?',
    answer: 'Nggak perlu. Undangannya tinggal diketuk dan terbuka di browser HP. Menjawab undangan dan membuka QR juga di situ.',
  },
  {
    question: 'Kalau ada yang lupa bawa QR?',
    answer: 'Pasti ada, dan itu nggak masalah. Cari saja namanya. Yang datang tanpa ada di daftar juga bisa dicatat di tempat.',
  },
  {
    question: 'Kalau sinyal di gedung jelek?',
    answer:
      'Tamu yang ada di daftar tetap bisa check-in. Catatannya disimpan di HP, lalu terkirim begitu sinyal balik. Yang penting, buka halaman check-in sebelum acara mulai.',
  },
  {
    question: 'Angka porsinya bisa dipercaya?',
    answer:
      'Seakurat jawaban tamumu. Namanya juga manusia, ada saja yang berubah pikiran, jadi siapkan sedikit lebih. Yang belum menjawab kelihatan, tinggal kamu ingatkan.',
  },
  {
    question: 'Daftar tamunya bisa dilihat siapa saja?',
    answer:
      'Cuma kamu lewat akunmu, dan penerima tamu yang kamu kasih link check-in. Mereka nggak bisa lihat nomor telepon tamu, dan link-nya bisa kamu ganti kapan saja.',
  },
  {
    question: 'Bedanya tiap kelas apa?',
    answer:
      'Temanya, jumlah tamunya, dan masa aktifnya. Santai cukup untuk acara sampai 100 tamu. Kalau mau check-in QR dan rekap Excel, ambil Seru atau Spesial.',
  },
  {
    question: 'Kapan harus bayar?',
    answer: 'Nanti saja, kalau undangannya sudah pas dan mau disebar. Bikin undangan dan mencatat tamu gratis.',
  },
];

export default function FAQ({ items = faqs }: { items?: typeof faqs }) {
  return (
    <section id='faq' className='menyusul scroll-mt-16 kertas-polos px-5 py-16 sm:px-8 lg:py-24'>
      <JsonLd
        data={{
          '@context': 'https://schema.org', '@type': 'FAQPage',
          mainEntity: items.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer } })),
        }}
      />
      <div className='mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20'>
        <SectionHead title='Pasti ada yang mau ditanyakan' />
        <div className='baris coret bg-(--lembar) px-5 py-1 sm:px-8'>
          {items.map((f) => (
            <details key={f.question} className='group'>
              <summary className='flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden'>
                {f.question}
                <Plus size={22} aria-hidden='true' className='flex-shrink-0 text-pink-600 transition-transform group-open:rotate-45' />
              </summary>
              <p className='max-w-2xl pb-6 pr-8 leading-relaxed text-(--redup)'>{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
