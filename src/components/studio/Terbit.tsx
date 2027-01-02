'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Copy, ExternalLink, Loader2, MessageCircle, Users, X } from 'lucide-react';
import { mutate } from 'swr';
import { toast } from 'sonner';
import { segarkanAkun, useAkun } from '@/hooks/useData';
import { invitationTitle } from '@/lib/invitation';
import { KEBIJAKAN } from '@/lib/kebijakan';
import { PACKAGES } from '@/lib/packages';
import { requestJson, showError } from '@/lib/requestJson';
import { bolehPakai } from '@/lib/tingkat';
import type { AllInvitationData } from '@/types/interface';

const tanggal = (d: Date) => d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
const link = 'flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 px-4 text-sm font-semibold hover:border-white/50';

/** Ringkasan, kredit yang dipakai, lalu link yang siap dibagikan */
export default function Terbit({ data, tersimpan, peringatan, onPeriksa, onTerbit, onClose }: {
  data: AllInvitationData;
  /** Semua perubahan sudah sampai ke server */
  tersimpan: boolean;
  peringatan: string[];
  onPeriksa?: (i: number) => void;
  onTerbit: () => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { data: akun, error, mutate: ulang } = useAkun();
  const [pilihan, setPilihan] = useState<'gratis' | 'berbayar'>();
  const [proses, setProses] = useState(false);
  const [selesai, setSelesai] = useState(false);
  useEffect(() => dialog.current?.showModal(), []);

  const kredit = akun?.kredit;
  const sumber = pilihan || (kredit && (kredit.berbayar > 0 || !kredit.gratis) ? 'berbayar' : 'gratis');
  const terkunci = akun && !bolehPakai(data.product, akun);
  const habis = kredit && !kredit[sumber];
  const sampai = new Date();
  sampai.setMonth(sampai.getMonth() + KEBIJAKAN.bulanTerbit);
  const alamat = `${typeof window === 'undefined' ? '' : window.location.origin}/${data.invitationUrl}`;

  const terbitkan = async () => {
    setProses(true);
    try {
      await requestJson(`/api/invitation/${data.invitationId}/publish`, 'POST', { sumber });
      segarkanAkun();
      mutate((key) => Array.isArray(key) && key[0] === 'user-invitations');
      setSelesai(true);
      onTerbit();
    } catch (e) {
      showError(e instanceof TypeError ? new Error('Koneksi terputus. Muat ulang untuk memastikan undangannya sudah aktif atau belum.') : e);
      ulang();
    } finally {
      setProses(false);
    }
  };
  const salinLink = () => navigator.clipboard.writeText(alamat).then(() => toast.success('Link undangan disalin'), () => toast.error('Link gagal disalin'));

  return (
    <dialog ref={dialog} aria-labelledby='judul-terbit' onClose={onClose} onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className='m-auto max-h-[calc(100dvh-1.5rem)] w-[min(30rem,calc(100vw-1.5rem))] overflow-y-auto rounded-2xl bg-(--lembar) p-0 text-white backdrop:bg-black/50'>
      <div className='p-5 sm:p-7'>
        <div className='flex items-start justify-between gap-3'>
          <h2 id='judul-terbit' className='judul text-3xl leading-tight'>{selesai ? 'Undanganmu sudah aktif' : 'Aktifkan undangan'}</h2>
          <button onClick={() => dialog.current?.close()} aria-label='Tutup' className='-mr-2 -mt-1 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl hover:bg-gray-700'><X size={20} /></button>
        </div>
        {selesai ? (
          <div className='mt-3 space-y-5'>
            <p className='text-gray-300'>Tamu bisa membukanya sampai {tanggal(sampai)}. Perubahan berikutnya baru tampil ke tamu setelah kamu menekan Perbarui.</p>
            <p className='break-all font-semibold'>{alamat}</p>
            <div className='flex flex-wrap gap-2'>
              <button onClick={salinLink} className={link}><Copy size={17} aria-hidden='true' /> Salin link</button>
              <a href={alamat} target='_blank' rel='noopener noreferrer' className={link}><ExternalLink size={17} aria-hidden='true' /> Buka</a>
              <a href={`https://wa.me/?text=${encodeURIComponent(`Undangan ${invitationTitle(data)}\n${alamat}`)}`} target='_blank' rel='noopener noreferrer' className={link}><MessageCircle size={17} aria-hidden='true' /> WhatsApp</a>
            </div>
            <Link href={`/dashboard/guests?inv=${data.invitationId}`} className='flex min-h-11 items-center gap-2 font-semibold text-pink-400'><Users size={18} aria-hidden='true' /> Buat link untuk tiap tamu</Link>
          </div>
        ) : (
          <>
            <dl className='mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm'>
              <dt className='text-gray-400'>Acara</dt><dd className='font-semibold'>{invitationTitle(data)}</dd>
              <dt className='text-gray-400'>Template</dt><dd>{data.product?.productName === 'Kosong' ? 'Halaman kosong' : data.product?.productName}</dd>
              <dt className='text-gray-400'>Link</dt><dd className='break-all'>{alamat.replace(/^https?:\/\//, '')}</dd>
              <dt className='text-gray-400'>Aktif sampai</dt><dd>{tanggal(sampai)} ({KEBIJAKAN.bulanTerbit} bulan)</dd>
            </dl>

            {peringatan.length > 0 && (
              <section className='mt-5 text-sm'>
                <h3 className='font-semibold text-amber-300'>Masih ada yang kosong</h3>
                <ul className='mt-1'>
                  {peringatan.slice(0, 5).map((p, i) => <li key={p}>{onPeriksa ? <button onClick={() => { dialog.current?.close(); onPeriksa(i); }} className='min-h-11 text-left underline decoration-white/30 underline-offset-4 hover:decoration-white'>{p}</button> : <span className='block py-1.5'>{p}</span>}</li>)}
                </ul>
                {peringatan.length > 5 && <p className='text-gray-400'>dan {peringatan.length - 5} lainnya</p>}
              </section>
            )}

            {error && <p role='alert' className='mt-5 text-sm text-red-300'>Saldo kredit gagal dimuat. <button onClick={() => ulang()} className='min-h-11 font-semibold underline'>Coba lagi</button></p>}
            {terkunci ? (
              <div className='mt-6'>
                <p className='text-sm text-gray-300'>Template {data.product.productName} belum kamu miliki. Desainmu tetap tersimpan, dan bisa diaktifkan setelah templatenya dibeli.</p>
                <Link href={`/dashboard/catalogue/${encodeURIComponent(data.product.productName)}`} className='mt-3 flex min-h-12 items-center justify-center rounded-xl bg-pink-600 font-semibold text-white hover:bg-pink-500'>Lihat template</Link>
              </div>
            ) : kredit && (
              <>
                <fieldset className='mt-6'>
                  <legend className='mb-1 font-semibold'>Pakai kredit</legend>
                  {([
                    ['gratis', 'Kredit gratis', `Sampai ${PACKAGES.silver.maxGuests} tamu, tanpa check-in${KEBIJAKAN.merekDiGratis ? ', dan ada tulisan Dibuat dengan JanjiKita' : ''}`],
                    ['berbayar', 'Kredit berbayar', 'Tamu tanpa batas, check-in QR, dan tanpa nama JanjiKita'],
                  ] as const).map(([id, nama, isi]) => (
                    <label key={id} className={`flex gap-3 py-3 ${kredit[id] ? 'cursor-pointer' : 'text-gray-400'}`}>
                      <input type='radio' name='kredit' checked={sumber === id} disabled={!kredit[id]} onChange={() => setPilihan(id)} className='mt-0.5 h-5 w-5 flex-shrink-0 accent-pink-600' />
                      <span><span className='block font-semibold'>{nama}, sisa {kredit[id]}</span><span className='block text-sm text-gray-400'>{isi}</span></span>
                    </label>
                  ))}
                </fieldset>
                {habis ? (
                  <div className='mt-3'>
                    <p className='text-sm text-gray-300'>Kreditmu habis. Desainmu tetap tersimpan sebagai draf.</p>
                    <Link href='/dashboard/credits' className='mt-3 flex min-h-12 items-center justify-center rounded-xl bg-pink-600 font-semibold text-white hover:bg-pink-500'>Lihat kredit</Link>
                  </div>
                ) : (
                  <>
                    <button onClick={terbitkan} disabled={proses || !tersimpan} className='mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-pink-600 font-semibold text-white hover:bg-pink-500 disabled:opacity-60'>
                      {(proses || !tersimpan) && <Loader2 size={18} className='animate-spin' aria-hidden='true' />} {proses ? 'Mengaktifkan…' : tersimpan ? 'Aktifkan dengan 1 kredit' : 'Menyimpan dulu…'}
                    </button>
                    <p className='mt-2 text-center text-sm text-gray-400'>Mengubah isinya nanti tidak memakai kredit lagi.</p>
                  </>
                )}
              </>
            )}
            {!akun && !error && <p className='mt-6 flex items-center gap-2 text-sm text-gray-400'><Loader2 size={16} className='animate-spin' /> Memuat kredit…</p>}
          </>
        )}
      </div>
    </dialog>
  );
}
