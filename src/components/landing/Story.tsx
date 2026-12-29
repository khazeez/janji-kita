import Doodle from '@/components/coretan/Doodle';

const DIARY = [
  {
    when: 'H-45',
    time: 'Kamis, 21.40',
    trouble: 'Budi baru selesai menulis nama tamu ke-12. Masih ada 188 lagi. Di grup keluarga, Tante sudah tanya, “Undangannya mana?”',
    better: 'Daftar tamunya tinggal diunggah dari Excel. Semua orang langsung punya undangan dengan namanya sendiri.',
  },
  {
    when: 'H-14',
    time: 'Minggu, 13.05',
    trouble: 'Katering minta jumlah porsi. Siti tanya tamunya satu per satu. Ada yang jawab “insyaallah”, ada yang cuma kirim stiker.',
    better: 'Tamu menjawab langsung di undangannya: datang atau nggak, dan berapa orang. Siti tinggal lihat totalnya.',
  },
  {
    when: 'Hari H',
    time: 'Minggu, 11.10',
    trouble: 'Antrean di meja tamu sudah sampai parkiran. Buku tamunya cuma satu. Pulpennya entah ke mana.',
    better: 'QR dipindai, tamu masuk. Budi dan Siti bisa fokus salaman dan foto-foto.',
  },
];

/** Cerita Budi dan Siti: repotnya mengurus tamu, lalu bagaimana JanjiKita membantu */
export default function Story() {
  return (
    <section className='menyusul overflow-hidden px-5 py-20 sm:px-8 lg:py-28'>
      <div className='mx-auto max-w-6xl'>
        <h2 className='judul max-w-3xl text-balance text-4xl leading-[1.1] md:text-6xl'>
          Nikahnya sehari. <span className='stabilo'>Pusingnya berbulan-bulan.</span>
        </h2>
        <p className='mt-5 max-w-xl text-lg leading-relaxed text-(--redup)'>
          Bayangkan Budi dan Siti. Gedung sudah dapat, baju sudah pas. Terus mereka sampai di urusan tamu.
        </p>
        <ol className='baris mt-10'>
          {DIARY.map((day, i) => (
            <li key={day.when} className='grid gap-x-10 gap-y-5 py-9 lg:grid-cols-[9rem_1fr_24rem] lg:items-center'>
              <div>
                <h3 className='judul text-4xl leading-none text-pink-700'>{day.when}</h3>
                <p className='mt-2 text-sm text-(--redup)'>{day.time}</p>
              </div>
              <p className='max-w-lg text-xl leading-relaxed'>{day.trouble}</p>
              <div className={`kertas-asli relative ml-8 coret bg-[#fff3ae] p-5 lg:ml-0 ${i % 2 ? '-rotate-1' : 'rotate-1'}`}>
                <Doodle name='panah' className='absolute -left-9 top-5 h-6 w-8 text-pink-600 lg:-left-11 lg:h-7 lg:w-10' />
                <p className='font-semibold'>Kalau pakai JanjiKita</p>
                <p className='mt-1 leading-relaxed'>{day.better}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
