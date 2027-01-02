'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { BarChart3, Copy, Ellipsis, Loader2, Pencil, Send, TextCursorInput, Trash2, Users } from 'lucide-react';
import { mutate } from 'swr';
import { toast } from 'sonner';
import { invitationState } from '@/lib/invitationState';
import { namaDesain, STATUS, terakhirDiubah, waktuLalu } from '@/lib/desain';
import { requestJson, showError } from '@/lib/requestJson';
import type { AllInvitationData } from '@/types/interface';
import { field, primaryButton, secondaryButton } from '../layout/dashboard-ui/styles';
import { Online } from './Lencana';
import MenuKecil, { butirMenu } from './MenuKecil';
import Sampul from './Sampul';

export const segarkanDesain = () => mutate((key) => Array.isArray(key) && key[0] === 'user-invitations');
export const asalDesain = (d: AllInvitationData) => (d.product?.productName === 'Kosong' ? 'Halaman kosong' : d.product?.productName || '');

/** Lebar kartu, supaya sampul kanvas digambar pas */
export function useLebar() {
  const ref = useRef<HTMLDivElement>(null);
  const [lebar, setLebar] = useState(0);
  useEffect(() => {
    const p = new ResizeObserver(([e]) => setLebar(Math.round(e.contentRect.width)));
    p.observe(ref.current!);
    return () => p.disconnect();
  }, []);
  return [ref, lebar] as const;
}

function Konfirmasi({ data, onClose }: { data: AllInvitationData; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [proses, setProses] = useState(false);
  const aktif = invitationState(data) === 'active';
  useEffect(() => ref.current?.showModal(), []);
  const hapus = async () => {
    setProses(true);
    try {
      await requestJson(`/api/invitation/${data.invitationId}`, 'DELETE', { matikanLink: aktif });
      await segarkanDesain();
      toast.success('Desain dihapus');
      onClose();
    } catch (e) { showError(e); setProses(false); }
  };
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby='judul-hapus' className='m-auto w-[min(26rem,calc(100vw-1.5rem))] rounded-2xl bg-(--lembar) p-6 text-white backdrop:bg-black/50'>
      <h2 id='judul-hapus' className='judul text-2xl'>Hapus {namaDesain(data)}?</h2>
      <p className='mt-2 text-gray-300'>{aktif ? 'Undangan ini sedang aktif. Kalau dihapus, tamu tidak bisa membuka link-nya lagi, dan kreditnya tidak kembali.' : 'Desain ini hilang dari daftarmu. Template dan foto di pustakamu tidak ikut terhapus.'}</p>
      <div className='mt-6 flex justify-end gap-2'>
        <button onClick={() => ref.current?.close()} className={secondaryButton}>Batal</button>
        <button onClick={hapus} disabled={proses} className={`${primaryButton} bg-red-600! hover:bg-red-700!`}>{proses && <Loader2 size={16} className='animate-spin' />} {aktif ? 'Hapus dan matikan link' : 'Hapus'}</button>
      </div>
    </dialog>
  );
}

/** Satu desain: sampul, nama, dan menu ganti nama, duplikat, terbit, hapus */
export default function KartuDesain({ data, onTerbit }: { data: AllInvitationData; onTerbit?: () => void }) {
  const [ref, lebar] = useLebar();
  const [namai, setNamai] = useState(false);
  const [hapus, setHapus] = useState(false);
  const [proses, setProses] = useState(false);
  const keadaan = invitationState(data);
  const editor = `/invitation/${data.invitationId}/preview`;
  const gantiNama = async (nama: string) => {
    setNamai(false);
    if (nama.trim() === (data.projectName || '')) return;
    try {
      await requestJson(`/api/invitation/${data.invitationId}`, 'PATCH', { projectName: nama.trim() });
      await segarkanDesain();
    } catch (e) { showError(e); }
  };
  const duplikat = async () => {
    setProses(true);
    try {
      await requestJson(`/api/invitation/${data.invitationId}/duplicate`, 'POST');
      await segarkanDesain();
      toast.success('Salinannya sudah jadi');
    } catch (e) { showError(e); } finally { setProses(false); }
  };
  return (
    <li className='min-w-0'>
      <div ref={ref} className='relative aspect-[7/10] overflow-hidden rounded-lg bg-(--teduh)'>
        {lebar > 0 && <span className={`block h-full ${keadaan === 'expired' ? 'opacity-60 grayscale' : ''}`}><Sampul data={data} lebar={lebar} /></span>}
        {keadaan === 'active' && <Online diSampul />}
        {proses && <span className='absolute inset-0 flex items-center justify-center bg-black/40'><Loader2 className='animate-spin text-[#fff]' aria-label='Menyalin' /></span>}
        {/* Di atas sampulnya, karena sampul kanvas bisa memuat tombol */}
        <Link href={editor} aria-label={`Buka ${namaDesain(data)}`} className='absolute inset-0 rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pink-600' />
      </div>
      <div className='mt-2 flex items-start gap-1'>
        <div className='min-w-0 flex-1 pt-1'>
          {namai ? (
            <input autoFocus aria-label='Nama desain' defaultValue={data.projectName || namaDesain(data)} maxLength={80} className={`${field} w-full px-2!`} onFocus={(e) => e.target.select()} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') setNamai(false); }} onBlur={(e) => gantiNama(e.target.value)} />
          ) : <h3 className='truncate font-semibold'><Link href={editor}>{namaDesain(data)}</Link></h3>}
          <p className='truncate text-sm text-gray-400'>{asalDesain(data)}</p>
          <p className='text-sm text-gray-400'><span className={keadaan === 'active' ? 'font-semibold text-green-400' : ''}>{STATUS[keadaan]}</span>, diubah {waktuLalu(terakhirDiubah(data))}</p>
        </div>
        <MenuKecil kanan label={`Menu ${namaDesain(data)}`} className='flex h-11 w-9 flex-shrink-0 items-center justify-center rounded-lg hover:bg-gray-700 aria-expanded:bg-(--garis)' tombol={<Ellipsis size={19} aria-hidden='true' />}>
          <Link className={butirMenu} href={editor}><Pencil size={17} aria-hidden='true' /> Edit</Link>
          <button className={butirMenu} onClick={() => setNamai(true)}><TextCursorInput size={17} aria-hidden='true' /> Ganti nama</button>
          <button className={butirMenu} onClick={duplikat}><Copy size={17} aria-hidden='true' /> Duplikat</button>
          {keadaan === 'draft' && onTerbit && <button className={butirMenu} onClick={onTerbit}><Send size={17} aria-hidden='true' /> Aktifkan</button>}
          {keadaan !== 'draft' && <Link className={butirMenu} href={`/dashboard/published#${data.invitationId}`}><BarChart3 size={17} aria-hidden='true' /> Link dan masa aktif</Link>}
          <Link className={butirMenu} href={`/dashboard/guests?inv=${data.invitationId}`}><Users size={17} aria-hidden='true' /> Daftar tamu</Link>
          <hr className='my-1 border-(--garis)' />
          <button className={`${butirMenu} text-red-400`} onClick={() => setHapus(true)}><Trash2 size={17} aria-hidden='true' /> Hapus</button>
        </MenuKecil>
      </div>
      {hapus && <Konfirmasi data={data} onClose={() => setHapus(false)} />}
    </li>
  );
}
export const kisiDesain = 'grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 xl:grid-cols-5 lg:grid-cols-4';
