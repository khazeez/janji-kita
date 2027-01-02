'use client';

import Link from 'next/link';
import { toast } from 'sonner';
import { Copy, Ellipsis, ExternalLink, Loader2, MessageCircle, MessagesSquare, Pencil, Share2, Users } from 'lucide-react';
import { AcaraSingkat, AngkaTamu, Mundur, useKini } from '@/components/dashboard/DetailUndangan';
import { Online } from '@/components/dashboard/Lencana';
import MenuKecil, { butirMenu } from '@/components/dashboard/MenuKecil';
import Sampul from '@/components/dashboard/Sampul';
import { useDesain } from '@/components/dashboard/useDesain';
import LoadError from '@/components/layout/dashboard-ui/LoadError';
import { primaryButton, quietButton, rows, secondaryButton } from '@/components/layout/dashboard-ui/styles';
import { useAkun } from '@/hooks/useData';
import { usePayment } from '@/hooks/usePayment';
import { linkKurang, namaDesain, segeraHabis, sisaHari, tanggalPendek } from '@/lib/desain';
import { invitationTitle } from '@/lib/invitation';
import { invitationState } from '@/lib/invitationState';
import { formatPrice } from '@/lib/price';
import type { AllInvitationData } from '@/types/interface';

const alamat = (d: AllInvitationData) => `${window.location.origin}/${d.invitationUrl}`;
/** Ditawarkan saat dibutuhkan saja: sudah habis, hampir habis, atau habis sebelum acaranya */
const perluPanjang = (d: AllInvitationData) => !!d.expiredAt && (invitationState(d) === 'expired' || segeraHabis(d) || linkKurang(d));

export default function UndanganTerbit() {
  const { desain, memuat, gagal, sibuk, ulang } = useDesain();
  const { data: akun } = useAkun();
  const { payingId, pay } = usePayment();
  const kini = useKini();
  if (memuat) return <Loader2 aria-label='Memuat undangan' className='mx-auto my-32 h-8 w-8 animate-spin text-pink-500' />;
  if (gagal || !desain) return <LoadError message='Undanganmu gagal dimuat.' busy={sibuk} onRetry={ulang} />;
  const perpanjangan = akun?.toko.find((t) => t.kind === 'renewal');
  const terbit = desain.filter((d) => invitationState(d) !== 'draft').sort((a, b) => Date.parse(b.publishedAt || b.createdAt) - Date.parse(a.publishedAt || a.createdAt));
  const salinLink = (d: AllInvitationData) => navigator.clipboard.writeText(alamat(d)).then(() => toast.success('Link undangan disalin'), () => toast.error('Link gagal disalin'));
  const aktif = terbit.filter((d) => invitationState(d) === 'active');
  const habis = terbit.filter((d) => invitationState(d) === 'expired');
  // HP: sampul di samping judul, angka dan tombol di bawahnya selebar layar. Laptop: hitung mundur dan tombol rata kanan.
  const baris = (d: AllInvitationData) => {
    const mati = invitationState(d) === 'expired';
    const sisa = sisaHari(d);
    return (
      <li key={d.invitationId} id={d.invitationId} className='grid scroll-mt-4 grid-cols-[84px_minmax(0,1fr)] gap-x-4 gap-y-5 py-6 lg:grid-cols-[104px_minmax(0,1fr)_auto] lg:gap-x-6'>
        <div aria-hidden='true' className={`h-[120px] overflow-hidden rounded-md lg:row-span-2 lg:h-[149px] ${mati ? 'opacity-60 grayscale' : ''}`}><Sampul data={d} lebar={84} /></div>
        <div className='min-w-0 text-sm text-gray-400'>
          <div className='mb-1 flex flex-wrap items-center gap-x-3 gap-y-1.5'><h2 className='max-w-full truncate text-lg font-semibold text-white'>{namaDesain(d)}</h2>{!mati && <Online />}</div>
          <AcaraSingkat data={d} kini={kini} />
          <p className={mati ? 'text-red-400' : segeraHabis(d) ? 'text-yellow-300' : ''}>{mati ? `Habis ${tanggalPendek(d.expiredAt)}` : sisa === null ? 'Aktif selamanya' : `Link aktif sampai ${tanggalPendek(d.expiredAt)}${segeraHabis(d) ? `, ${sisa} hari lagi` : ''}`}</p>
          {!mati && linkKurang(d, kini) && <p className='text-yellow-300'>Link-nya habis sebelum acaranya. Perpanjang dulu.</p>}
        </div>
        {!mati && <div className='col-start-2 -mt-3 lg:col-start-3 lg:mt-0 lg:text-right'><Mundur data={d} kini={kini} /></div>}
        <div className='col-span-2 self-end lg:col-span-1 lg:col-start-2'><AngkaTamu data={d} /></div>
        <div className='col-span-2 flex flex-wrap items-center gap-2 self-end lg:col-span-1 lg:col-start-3 lg:justify-end'>
          {!mati && (
          <MenuKecil className={primaryButton} tombol={<><Share2 size={16} aria-hidden='true' /> Bagikan</>}>
            <a href={`https://wa.me/?text=${encodeURIComponent(`Undangan ${invitationTitle(d)}\n${alamat(d)}`)}`} target='_blank' rel='noopener noreferrer' className={butirMenu}><MessageCircle size={17} aria-hidden='true' /> Kirim lewat WhatsApp</a>
            <button onClick={() => salinLink(d)} className={butirMenu}><Copy size={17} aria-hidden='true' /> Salin link</button>
            <Link href={`/dashboard/guests?inv=${d.invitationId}`} className={butirMenu}><Users size={17} aria-hidden='true' /> Kirim ke tiap tamu</Link>
          </MenuKecil>
          )}
          {perluPanjang(d) && perpanjangan && (
            <button onClick={() => pay('perpanjang', d.invitationId, perpanjangan.price)} disabled={payingId === d.invitationId} className={mati ? primaryButton : secondaryButton}>{payingId === d.invitationId && <Loader2 size={16} className='animate-spin' />} Perpanjang {perpanjangan.quantity} bulan, {formatPrice(perpanjangan.price)}</button>
          )}
          <Link href={`/invitation/${d.invitationId}/preview`} className={secondaryButton}><Pencil size={16} aria-hidden='true' /> Edit</Link>
        <MenuKecil kanan label={`Menu ${namaDesain(d)}`} className={`${quietButton} w-11`} tombol={<Ellipsis size={19} aria-hidden='true' />}>
          {!mati && <a href={`/${d.invitationUrl}`} target='_blank' rel='noopener noreferrer' className={butirMenu}><ExternalLink size={17} aria-hidden='true' /> Buka undangan</a>}
          <Link href={`/dashboard/guests?inv=${d.invitationId}`} className={butirMenu}><Users size={17} aria-hidden='true' /> Daftar tamu</Link>
          <Link href={`/dashboard/attendance?inv=${d.invitationId}`} className={butirMenu}><MessagesSquare size={17} aria-hidden='true' /> Ucapan</Link>
        </MenuKecil>
        </div>
        {mati && akun && !perpanjangan && <p className='col-span-full text-sm text-gray-400'>Perpanjangan belum tersedia. Hubungi kami lewat Bantuan di halaman Akun dan pengaturan.</p>}
      </li>
    );
  };
  return (
    <div>
      <h1>Undangan aktif</h1>
      {!terbit.length ? (
        <div className='py-16'><p className='judul text-2xl'>Belum ada yang aktif</p><p className='mb-6 mt-2 text-gray-400'>Undangan yang kamu aktifkan muncul di sini, lengkap dengan link dan masa aktifnya.</p><Link href='/dashboard/designs' className={`${primaryButton} w-fit`}>Lihat desain saya</Link></div>
      ) : (
        <>
          {aktif.length > 0 && <ul className={`${rows} mt-4`}>{aktif.map(baris)}</ul>}
          {habis.length > 0 && <section className='mt-12'><h2 className='judul text-2xl'>Masa aktifnya habis</h2><p className='mt-1 text-sm text-gray-400'>Tamu tidak bisa membuka link-nya, tapi desainnya tetap tersimpan.</p><ul className={`${rows} mt-2`}>{habis.map(baris)}</ul></section>}
        </>
      )}
    </div>
  );
}
