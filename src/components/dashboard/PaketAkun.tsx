'use client';

import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { hargaTemplate } from '@/components/catalogue/statusTemplate';
import { primaryButton, rows } from '@/components/layout/dashboard-ui/styles';
import { useAkun, useProducts } from '@/hooks/useData';
import { formatPrice } from '@/lib/price';
import { keTingkat, NAMA_TINGKAT, peringkat, slugTingkat, TENTANG_TINGKAT, TINGKAT } from '@/lib/tingkat';

/** Paket akun: tingkat tertinggi dari template yang dimiliki, beserta apa saja yang sudah terbuka */
export default function PaketAkun({ undanganAktif }: { undanganAktif?: number }) {
  const { data: akun, error, mutate } = useAkun();
  const { data: produk } = useProducts();
  if (error && !akun) return <p className='text-gray-300'>Paketmu gagal dimuat. <button onClick={() => mutate()} className='min-h-11 font-semibold text-pink-400'>Coba lagi</button></p>;
  if (!akun) return <Loader2 aria-label='Memuat paket' className='h-6 w-6 animate-spin text-pink-500' />;
  const punya = (produk || []).filter((p) => akun.template.includes(p.productId));
  const berikut = TINGKAT[peringkat(akun.tingkat) + 1];
  const harga = (t: string) => {
    const h = (produk || []).filter((p) => keTingkat(p.tier) === t).map(hargaTemplate).filter((n) => n > 0);
    return h.length ? formatPrice(Math.min(...h)) : '';
  };
  const { gratis, berbayar } = akun.kredit;
  return (
    <div>
      <p className='judul text-4xl leading-tight'>{NAMA_TINGKAT[akun.tingkat]}</p>
      <p className='mt-1 text-gray-300'>{akun.tingkat === 'bronze' ? 'Gratis, tanpa batas waktu.' : 'Sekali bayar, jadi milikmu seterusnya. Tidak ada tagihan bulanan.'}</p>
      <dl className={`${rows} mt-5`}>
        <div className='flex justify-between gap-6 py-3'><dt className='text-gray-400'>Template berbayar</dt><dd className='text-right'>{punya.length ? punya.map((p) => p.productName).join(', ') : akun.template.length || 'Belum ada'}</dd></div>
        <div className='flex justify-between gap-6 py-3'><dt className='text-gray-400'>Sisa kredit</dt><dd className='text-right'>{gratis} gratis, {berbayar} berbayar</dd></div>
        {undanganAktif !== undefined && <div className='flex justify-between gap-6 py-3'><dt className='text-gray-400'>Undangan aktif</dt><dd>{undanganAktif}</dd></div>}
      </dl>
      <h3 className='mb-1 mt-8 font-semibold'>Semua paket</h3>
      <ul className={rows}>
        {TINGKAT.map((t) => (
          <li key={t} className='flex items-start justify-between gap-6 py-3'>
            <span><span className='block font-semibold'>{NAMA_TINGKAT[t]}</span><span className='text-sm text-gray-400'>{TENTANG_TINGKAT[t]}</span></span>
            <span className='flex-shrink-0 text-right'><span className='block tabular-nums'>{t === 'bronze' ? 'Gratis' : harga(t)}</span>{t === akun.tingkat && <span className='text-sm font-semibold text-green-400'>Paketmu</span>}</span>
          </li>
        ))}
      </ul>
      <div className='mt-5 flex flex-wrap items-center gap-x-6 gap-y-2'>
        {berikut && <Link href={`/dashboard/catalogue?tingkat=${slugTingkat(berikut)}`} className={primaryButton}>Lihat template {NAMA_TINGKAT[berikut]}</Link>}
        <Link href='/dashboard/credits' className='flex min-h-11 items-center text-sm font-semibold text-pink-400'>Kredit</Link>
        <Link href='/dashboard/transaction' className='flex min-h-11 items-center text-sm font-semibold text-pink-400'>Transaksi</Link>
      </div>
    </div>
  );
}
