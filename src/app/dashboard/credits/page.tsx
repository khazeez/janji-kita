'use client';

import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { useDesain } from '@/components/dashboard/useDesain';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { rows, secondaryButton } from '@/components/layout/dashboard-ui/styles';
import { useAkun, type Akun } from '@/hooks/useData';
import { usePayment } from '@/hooks/usePayment';
import { namaDesain, tanggalPendek } from '@/lib/desain';
import { KEBIJAKAN } from '@/lib/kebijakan';
import { PACKAGES } from '@/lib/packages';
import { formatPrice } from '@/lib/price';

const ALASAN: Record<Akun['riwayat'][number]['reason'], string> = { signup: 'Kredit gratis akun baru', purchase: 'Pembelian kredit', publish: 'Mengaktifkan undangan', bonus: 'Bonus', refund: 'Kredit dikembalikan' };

export default function Kredit() {
  const { data: akun, error, isValidating, mutate } = useAkun();
  const { desain } = useDesain();
  const { payingId, pay } = usePayment();
  if (error && !akun) return <LoadError message='Kreditmu gagal dimuat.' busy={isValidating} onRetry={() => mutate()} />;
  if (!akun) return <Loader2 aria-label='Memuat kredit' className='mx-auto my-32 h-8 w-8 animate-spin text-pink-500' />;
  const paket = akun.toko.filter((t) => t.kind === 'credit');
  const satuan = (t: (typeof paket)[number]) => t.price / t.quantity;
  return (
    <div>
      <div className='max-w-2xl'>
        <h1>Kredit</h1>
        <p className='mt-2 text-gray-300'>Satu kredit mengaktifkan satu undangan selama {KEBIJAKAN.bulanTerbit} bulan. Menyusun, menduplikat, dan mengubah undangan yang sudah aktif tidak memakai kredit.</p>
      </div>
      <div className='mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-2'>
      <div className='space-y-12'>
      <dl className='grid grid-cols-2 gap-3 sm:gap-4'>
        {([['Kredit gratis', akun.kredit.gratis, `Sampai ${PACKAGES.silver.maxGuests} tamu, tanpa check-in`], ['Kredit berbayar', akun.kredit.berbayar, 'Tamu tanpa batas dan check-in QR']] as const).map(([nama, n, isi]) => (
          <div key={nama} className='flex flex-col rounded-xl border border-(--garis) bg-(--lembar) p-4 sm:p-5'><dd className='judul order-first text-4xl'>{n}</dd><dt className='mt-1 font-semibold'>{nama}</dt><p className='text-sm text-gray-400'>{isi}</p></div>
        ))}
      </dl>
      <section>
        <h2 className='judul mb-2 text-2xl'>Beli kredit</h2>
        {paket.length ? (
          <>
            <ul className={rows}>
              {paket.map((t) => (
                <li key={t.itemId} className='flex items-center justify-between gap-4 py-3'>
                  <span><span className='block font-semibold'>{t.quantity} kredit</span>{t.quantity > 1 && <span className='text-sm text-gray-400'>{formatPrice(Math.round(satuan(t)))} tiap kredit</span>}</span>
                  <button onClick={() => pay('kredit', t.itemId, t.price)} disabled={!!payingId} className={secondaryButton}>{payingId === t.itemId && <Loader2 size={16} className='animate-spin' />} Beli {formatPrice(t.price)}</button>
                </li>
              ))}
            </ul>
            <p className='mt-3 text-sm text-gray-400'>Bayar dengan QRIS. Kredit berbayar tidak punya tanggal kedaluwarsa.</p>
          </>
        ) : <p className='text-gray-400'>Pembelian kredit belum dibuka.</p>}
      </section>
      </div>
      <section>
        <div className='flex items-baseline justify-between gap-4'><h2 className='judul text-2xl'>Riwayat kredit</h2><Link href='/dashboard/transaction' className='flex min-h-11 items-center text-sm font-semibold text-pink-400'>Semua transaksi</Link></div>
        {akun.riwayat.length ? (
          <ul className={rows}>
            {akun.riwayat.map((r) => {
              const d = desain?.find((x) => x.invitationId === r.invitationId);
              return (
                <li key={r.entryId} className='flex items-center justify-between gap-4 py-3'>
                  <span className='min-w-0'><span className='block truncate'>{ALASAN[r.reason]}{r.reason === 'publish' && (d ? `: ${namaDesain(d)}` : '')}</span><span className='text-sm text-gray-400'>{tanggalPendek(r.createdAt)}, {r.source === 'free' ? 'gratis' : 'berbayar'}</span></span>
                  <span className={`font-semibold tabular-nums ${r.delta > 0 ? 'text-green-400' : ''}`}>{r.delta > 0 ? '+' : '−'}{Math.abs(r.delta)}</span>
                </li>
              );
            })}
          </ul>
        ) : <p className='text-gray-400'>Belum ada riwayat.</p>}
      </section>
      </div>
    </div>
  );
}
