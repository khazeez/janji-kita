import { FileSpreadsheet, ListChecks, QrCode, Send } from 'lucide-react';

const steps = [
  {
    when: 'Sebelum acara',
    title: 'Kirim undangan ke tiap tamu',
    description:
      'Impor daftar tamu dari Excel, lalu kirim lewat WhatsApp. Setiap tamu mendapat link dengan namanya sendiri.',
    icon: Send,
  },
  {
    when: 'Menjelang acara',
    title: 'Lihat siapa yang akan hadir',
    description:
      'Tamu mengisi hadir atau tidak dan jumlah orangnya. Perkiraan porsi katering terhitung otomatis.',
    icon: ListChecks,
  },
  {
    when: 'Hari H',
    title: 'Scan QR di meja tamu',
    description:
      'Penerima tamu cukup membuka satu link di HP, tanpa pasang aplikasi. Tamu tanpa QR bisa dicari namanya.',
    icon: QrCode,
  },
  {
    when: 'Setelah acara',
    title: 'Unduh rekapnya',
    description:
      'Siapa yang datang, jam berapa, dan berapa orang, tersimpan rapi dalam satu file Excel.',
    icon: FileSpreadsheet,
  },
];

export default function Steps() {
  return (
    <section id='fitur' className='px-6 py-20 lg:py-28 text-white scroll-mt-16'>
      <div className='max-w-6xl mx-auto'>
        <h2 className='text-3xl md:text-5xl font-bold text-center text-balance'>
          Dari undangan pertama sampai tamu terakhir
        </h2>
        <ol className='mt-14 grid sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12'>
          {steps.map(({ when, title, description, icon: Icon }) => (
            <li key={when} className='border-t border-pink-500/40 pt-6'>
              <Icon className='w-8 h-8 text-pink-500' strokeWidth={1.5} aria-hidden='true' />
              <p className='mt-5 text-sm text-pink-300'>{when}</p>
              <h3 className='mt-1 text-xl font-bold'>{title}</h3>
              <p className='mt-2 text-sm leading-relaxed text-white/70'>{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
