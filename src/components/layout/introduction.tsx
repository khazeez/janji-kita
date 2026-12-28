import Link from 'next/link';
import { ArrowRight, CheckCircle } from 'lucide-react';

const stats = [
  { label: 'Diundang', value: '320', note: 'undangan' },
  { label: 'Perkiraan porsi', value: '486', note: 'orang akan hadir' },
  { label: 'Belum jawab', value: '41', note: 'undangan' },
  { label: 'Sudah datang', value: '212', note: 'orang' },
];
const guests = [
  { name: 'Ahmad Setiawan', group: 'Keluarga pria', status: 'Datang (3)', style: 'bg-pink-500/15 text-pink-300' },
  { name: 'Rina Wijaya', group: 'Kantor', status: 'Hadir (2)', style: 'bg-green-500/15 text-green-300' },
  { name: 'Dewi Lestari', group: 'Teman kuliah', status: 'Belum jawab', style: 'bg-gray-500/20 text-gray-300' },
];

export default function Introduction() {
  return (
    <section className='relative overflow-hidden px-6 pt-32 pb-20 lg:pt-44 lg:pb-28 text-white'>
      <div
        aria-hidden='true'
        className='absolute inset-0 bg-[radial-gradient(60%_50%_at_70%_20%,rgba(236,72,153,0.22),transparent)]'
      />
      <div className='relative max-w-6xl mx-auto grid lg:grid-cols-2 gap-14 items-center'>
        <div className='text-center lg:text-left'>
          <h1 className='text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-balance'>
            Urus semua <span className='text-pink-500'>tamu nikahan</span> di satu tempat
          </h1>
          <p className='mt-5 text-base md:text-lg text-white/75 max-w-xl mx-auto lg:mx-0'>
            Dari kirim undangan digital, konfirmasi hadir, sampai scan QR di hari H.
            Kamu tahu siapa yang datang sebelum pesan katering.
          </p>
          <div className='mt-8 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start'>
            <Link
              href='/sign-up'
              className='inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl bg-pink-600 hover:bg-pink-500 font-semibold transition-colors'
            >
              Coba gratis <ArrowRight size={18} />
            </Link>
            <a
              href='#fitur'
              className='inline-flex items-center justify-center px-7 py-4 rounded-xl border border-white/25 hover:border-white/60 font-semibold transition-colors'
            >
              Lihat cara kerjanya
            </a>
          </div>
          <p className='mt-4 text-sm text-white/60'>Bayar hanya saat undangan diaktifkan.</p>
        </div>

        <figure>
          <div className='rounded-3xl border border-white/10 bg-gray-900 p-4 sm:p-6 shadow-2xl shadow-pink-500/10'>
            <div className='grid grid-cols-2 gap-3'>
              {stats.map((s) => (
                <div key={s.label} className='rounded-2xl bg-gray-800/70 p-4'>
                  <p className='text-xs text-gray-400'>{s.label}</p>
                  <p className='text-2xl sm:text-3xl font-bold'>{s.value}</p>
                  <p className='text-xs text-gray-400'>{s.note}</p>
                </div>
              ))}
            </div>
            <ul className='mt-4 divide-y divide-white/10'>
              {guests.map((g) => (
                <li key={g.name} className='flex items-center justify-between gap-3 py-3'>
                  <div className='min-w-0'>
                    <p className='text-sm font-medium truncate'>{g.name}</p>
                    <p className='text-xs text-gray-400'>{g.group}</p>
                  </div>
                  <span className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap ${g.style}`}>
                    {g.status.startsWith('Datang') && <CheckCircle size={12} />}
                    {g.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <figcaption className='mt-3 text-center text-xs text-white/50'>Contoh tampilan dashboard tamu</figcaption>
        </figure>
      </div>
    </section>
  );
}
