import { Plus } from 'lucide-react';
import SectionHead from '@/components/landing/SectionHead';
import JsonLd from '@/components/seo/JsonLd';
import { KEBIJAKAN } from '@/lib/kebijakan';
import { PACKAGES } from '@/lib/packages';

const faqs = [
  ['Bisa nggak kalau nggak beli apa-apa?', 'Bisa banget. Halaman kosong dan semua template Free langsung bisa dipakai begitu kamu masuk.'],
  ['Apa aja yang gratis?', `Halaman kosong, template Free, hiasan dan animasi Free, plus ${KEBIJAKAN.kreditGratis} kredit buat mengaktifkan undangan. Tamunya sampai ${PACKAGES.silver.maxGuests} orang${KEBIJAKAN.merekDiGratis ? ', dan ada tulisan kecil Dibuat dengan JanjiKita' : ''}.`],
  ['Kredit itu apa?', `Kredit dipakai buat mengaktifkan undangan, supaya link-nya bisa dibuka tamu. Satu kredit untuk satu undangan, selama ${KEBIJAKAN.bulanTerbit} bulan. Selama masih bikin dan utak-atik, kreditnya nggak berkurang.`],
  ['Beli satu template, yang lain ikut kebuka?', 'Template lainnya nggak. Yang ikut kebuka itu hiasan dan animasinya: semua yang ada di paket itu dan paket di bawahnya.'],
  ['Boleh bikin lebih dari satu?', 'Boleh. Bikin beberapa versi, simpan semuanya, pilih yang paling cocok.'],
  ['Udah aktif, masih bisa diubah?', 'Masih. Ubah isinya, lalu tekan Perbarui. Link-nya tetap sama dan nggak kena kredit lagi.'],
  ['Undangannya aktif berapa lama?', `${KEBIJAKAN.bulanTerbit} bulan sejak diaktifkan. Habis itu link-nya mati, tapi desainnya tetap tersimpan di akunmu.`],
  ['Tamunya harus pasang aplikasi?', 'Nggak perlu. Tinggal ketuk link-nya, undangannya kebuka di browser HP. Jawab hadir dan kirim ucapan juga di situ.'],
  ['Boleh buat jualan undangan?', 'Belum boleh. Untuk sekarang pakainya buat acaramu sendiri, keluarga, atau teman.'],
].map(([question, answer]) => ({ question, answer }));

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
        <SectionHead title='Yang sering ditanyain' />
        <div className='baris'>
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
