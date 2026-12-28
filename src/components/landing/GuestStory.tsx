import QRCode from 'qrcode';
import { CheckCheck } from 'lucide-react';

const caption = 'mt-6 max-w-sm text-[17px] leading-relaxed text-[#5d4358]';
const heading = 'text-2xl font-bold';

/** Perjalanan satu tamu, digambarkan dengan benda yang benar-benar ia lihat */
export default async function GuestStory() {
  const qr = await QRCode.toString('https://janjikita.art', { type: 'svg', margin: 0, color: { dark: '#2a0b26', light: '#0000' } });
  return (
    <section id='fitur' className='scroll-mt-16 bg-white px-5 pb-24 pt-44 text-[#2a0b26] sm:px-8 lg:pb-32'>
      <div className='mx-auto max-w-7xl'>
        <h2 className='max-w-3xl text-balance text-4xl font-bold leading-[1.1] tracking-tight md:text-6xl'>
          Bu Rina diundang. Ini yang terjadi sampai ia duduk di kursinya.
        </h2>

        <div className='mt-16 grid gap-x-16 gap-y-20 md:grid-cols-2'>
          <div>
            <div className='flex min-h-72 items-end rounded-3xl bg-[#e5ddd5] p-5 sm:p-8'>
              <div className='ml-auto max-w-[19rem] rounded-2xl rounded-br-none bg-[#dcf8c6] p-4 text-[15px] leading-relaxed text-[#111b21]'>
                <p>Halo Bu Rina, Ibu diundang ke acara <strong>Budi &amp; Siti</strong>.</p>
                <p className='mt-2 break-all text-[#075e54] underline'>janjikita.art/budi-siti?g=RINA7K</p>
                <p className='mt-1 flex items-center justify-end gap-1 text-xs text-[#54656f]'>19.04 <CheckCheck size={15} className='text-[#1b84b8]' aria-hidden='true' /></p>
              </div>
            </div>
            <div className={caption}>
              <h3 className={`${heading} mb-2 text-[#2a0b26]`}>Undangan masuk di WhatsApp</h3>
              Daftar tamu diimpor dari Excel. Tiap orang mendapat link dengan namanya sendiri.
            </div>
          </div>

          <div className='md:mt-28'>
            <div className='flex min-h-72 flex-col justify-center rounded-3xl bg-pink-100 p-5 sm:p-8'>
              <p className='text-xl font-semibold'>Bu Rina, bisa hadir?</p>
              <div className='mt-5 flex flex-wrap gap-2 font-medium' aria-hidden='true'>
                <span className='rounded-full bg-pink-600 px-5 py-3 text-white'>Hadir</span>
                <span className='rounded-full border-2 border-pink-300 px-5 py-2.5'>Ragu-ragu</span>
                <span className='rounded-full border-2 border-pink-300 px-5 py-2.5'>Tidak hadir</span>
              </div>
              <p className='mt-6 flex items-baseline gap-3'><span className='text-6xl font-bold tabular-nums'>2</span> orang</p>
            </div>
            <div className={caption}>
              <h3 className={`${heading} mb-2 text-[#2a0b26]`}>Ia menjawab hadir, berdua</h3>
              Tanpa akun dan tanpa aplikasi. Jawabannya langsung masuk ke dashboard kamu.
            </div>
          </div>

          <div>
            <div className='flex min-h-72 items-center justify-center rounded-3xl bg-[#ffc93c] p-5 sm:p-8'>
              <div className='flex -rotate-3 overflow-hidden rounded-2xl bg-white'>
                <div className='w-36 p-4 sm:w-44' aria-hidden='true' dangerouslySetInnerHTML={{ __html: qr }} />
                <div className='flex flex-col justify-between border-l-2 border-dashed border-[#2a0b26]/30 p-4'>
                  <p className='text-lg font-bold leading-tight'>Bu Rina<br />Wijaya</p>
                  <p className='text-sm'>2 orang<br />Kantor</p>
                </div>
              </div>
            </div>
            <div className={caption}>
              <h3 className={`${heading} mb-2 text-[#2a0b26]`}>Di meja tamu, QR-nya dipindai</h3>
              Penerima tamu cukup membuka satu link di HP. Lupa bawa QR? Cari namanya.
            </div>
          </div>

          <div className='md:mt-28'>
            <div className='flex min-h-72 items-center overflow-hidden rounded-3xl bg-[#1d6f42] p-5 sm:p-8'>
              <table className='w-full border-collapse bg-white text-left text-sm'>
                <thead><tr className='bg-[#e2efe7]'>{['Nama', 'Orang', 'Datang'].map((h) => <th key={h} className='border border-[#b9cfc1] px-2.5 py-2 font-semibold'>{h}</th>)}</tr></thead>
                <tbody>
                  {[['Ahmad Setiawan', '3', '10.52'], ['Rina Wijaya', '2', '11.08'], ['Dewi Lestari', '1', '11.15'], ['Hendra Gunawan', '4', '11.21']].map((row) => (
                    <tr key={row[0]} className={row[0].startsWith('Rina') ? 'bg-pink-100 font-semibold' : ''}>
                      {row.map((cell) => <td key={cell} className='border border-[#b9cfc1] px-2.5 py-2 tabular-nums'>{cell}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={caption}>
              <h3 className={`${heading} mb-2 text-[#2a0b26]`}>Kedatangannya tercatat</h3>
              Setelah acara, unduh rekapnya sebagai Excel untuk daftar ucapan terima kasih.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
