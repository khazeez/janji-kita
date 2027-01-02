import type { CSSProperties, ReactNode } from 'react';
import Link from 'next/link';
import { Check, Minus } from 'lucide-react';
import { KEBIJAKAN } from '@/lib/kebijakan';
import { PACKAGES } from '@/lib/packages';
import { formatPrice } from '@/lib/price';
import { getPublicProducts } from '@/lib/products';
import { keTingkat, NAMA_TINGKAT, TINGKAT, type Tingkat } from '@/lib/tingkat';
import { getTokoPublik } from '@/lib/toko';
import SectionHead from './SectionHead';

const DAPAT: Record<Tingkat, string[]> = {
  bronze: ['Semua template Free', 'Hiasan dan animasi Free'],
  silver: ['1 template Premium Bronze', 'Hiasan dan animasi sampai Bronze'],
  gold: ['1 template Premium Silver', 'Hiasan dan animasi sampai Silver'],
  platinum: ['1 template Premium Gold', 'Semua hiasan dan animasi'],
};
const Ya = () => <Check size={22} className='text-green-800' aria-label='Ada' />;
const Tidak = () => <Minus size={22} className='text-(--redup)' aria-label='Nggak ada' />;

/** Dua langkah: bayar template, lalu kredit untuk mengaktifkan. Semua angka harga dari katalog; yang belum dijual tidak ditampilkan. */
export default async function Price() {
  const [template, toko] = await Promise.all([getPublicProducts(), getTokoPublik()]);
  const paket = TINGKAT.flatMap((t): { t: Tingkat; harga: string; angka: number }[] => {
    if (t === 'bronze') return [{ t, harga: 'Gratis', angka: 0 }];
    const h = (template || []).filter((p) => keTingkat(p.tier) === t).map((p) => Number(p.promoPriceNoPhoto)).filter((n) => n > 0);
    if (!h.length) return [];
    const [min, maks] = [Math.min(...h), Math.max(...h)];
    return [{ t, harga: min === maks ? formatPrice(min) : `Mulai ${formatPrice(min)}`, angka: min }];
  });
  const contoh = paket.find((p) => p.angka);
  const kredit = toko.filter((b) => b.kind === 'credit').sort((a, b) => a.quantity - b.quantity);
  const perpanjang = toko.filter((b) => b.kind !== 'credit').sort((a, b) => a.quantity - b.quantity);
  const banding: [string, ReactNode, ReactNode][] = [
    ['Jumlah tamu', `Sampai ${PACKAGES.silver.maxGuests}`, 'Bebas'],
    ['RSVP dan ucapan', <Ya key='a' />, <Ya key='b' />],
    ['Scan QR, layar sapa, rekap Excel', <Tidak key='a' />, <Ya key='b' />],
    ...(KEBIJAKAN.merekDiGratis ? [['Tanpa tulisan “Dibuat dengan JanjiKita”', <Tidak key='a' />, <Ya key='b' />] as [string, ReactNode, ReactNode]] : []),
  ];
  return (
    <section id='harga' className='menyusul kertas-teduh scroll-mt-16 px-5 py-16 sm:px-8 lg:py-24'>
      <div className='mx-auto max-w-6xl'>
        <SectionHead title={<>Sekali bayar, <span className='stabilo'>nggak ada langganan</span></>}>Bikin dan coba-coba dulu, gratis. Bayarnya nanti aja kalau udah ada yang kamu suka.</SectionHead>

        <h3 className='judul mt-12 text-3xl leading-tight'>1. Pilih template</h3>
        <p className='mt-2 max-w-2xl text-lg leading-relaxed text-(--redup)'>Dibeli sekali, jadi punyamu terus. Boleh dipakai buat banyak undangan.</p>
        <ul className='mt-8 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-4'>
          {paket.map(({ t, harga }, i) => (
            <li key={t} className='g-muncul' style={{ '--i': i } as CSSProperties}>
              <h4 className='text-lg font-semibold'>{NAMA_TINGKAT[t]}</h4>
              <p className='judul mt-1 text-4xl leading-tight tabular-nums'>{i ? harga : <span className='stabilo stabilo-hijau'>{harga}</span>}</p>
              <ul className='mt-4 space-y-2'>
                {DAPAT[t].map((d) => <li key={d} className='flex gap-2 leading-snug'><Check size={20} className='flex-none text-green-800' aria-hidden='true' />{d}</li>)}
              </ul>
            </li>
          ))}
        </ul>

        <div className='mt-16 grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]'>
          <div>
            <h3 className='judul text-3xl leading-tight'>2. Aktifkan undangannya</h3>
            <p className='mt-2 max-w-md text-lg leading-relaxed text-(--redup)'>Pakai 1 kredit buat 1 undangan, dan tamu bisa buka link-nya selama {KEBIJAKAN.bulanTerbit} bulan. Ganti isinya kapan aja nggak kena kredit lagi.</p>
            <p className='mt-4 max-w-md text-lg leading-relaxed'>Akun baru langsung dapat <span className='stabilo stabilo-hijau font-semibold'>{KEBIJAKAN.kreditGratis} kredit gratis</span>.</p>
            {contoh && <p className='mt-4 max-w-md text-lg leading-relaxed'>Jadi kalau pakai template {NAMA_TINGKAT[contoh.t]} dan kredit gratis, totalnya cuma <b className='whitespace-nowrap'>{formatPrice(contoh.angka)}</b>.</p>}
          </div>
          <div>
            <table className='w-full text-left'>
              <thead>
                <tr className='align-bottom'>
                  <th scope='col' className='pb-3'><span className='sr-only'>Yang didapat</span></th>
                  <th scope='col' className='w-[27%] pb-3 pl-3 text-lg font-semibold leading-snug'>Kredit gratis</th>
                  <th scope='col' className='w-[27%] pb-3 pl-3 text-lg font-semibold leading-snug'>Kredit berbayar</th>
                </tr>
              </thead>
              <tbody>
                {banding.map(([nama, a, b]) => (
                  <tr key={nama} className='garis-atas'>
                    <th scope='row' className='py-3.5 font-normal leading-snug'>{nama}</th><td className='py-3.5 pl-3'>{a}</td><td className='py-3.5 pl-3 font-semibold'>{b}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {[['Harga kredit', kredit], ['Perpanjang masa aktif', perpanjang]].map(([judul, isi]) => (isi as typeof toko).length > 0 && (
              <div key={judul as string} className='mt-8'>
                <h4 className='text-lg font-semibold'>{judul as string}</h4>
                <dl className='mt-2 grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4'>
                  {(isi as typeof toko).map((k) => <div key={k.quantity}><dt className='text-(--redup)'>{k.quantity} {k.kind === 'credit' ? 'kredit' : 'bulan'}</dt><dd className='text-xl font-semibold tabular-nums'>{formatPrice(k.price)}</dd></div>)}
                </dl>
                {isi === kredit && <p className='mt-3 text-(--redup)'>Kredit berbayar nggak ada hangusnya.</p>}
              </div>
            ))}
          </div>
        </div>
        <Link href='/create' className='tombol mt-12 inline-flex min-h-14 items-center bg-pink-600 px-7 text-lg font-semibold text-white hover:bg-pink-700'>Coba gratis</Link>
      </div>
    </section>
  );
}
