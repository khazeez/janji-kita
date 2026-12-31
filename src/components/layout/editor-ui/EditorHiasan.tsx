'use client';

import { useState } from 'react';
import { Eye, Loader2, RotateCcw, Trash2, Type, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { cocokTema, KELOMPOK_ASET, namaAset } from '@/lib/asetHiasan';
import type { Pilihan } from '@/lib/kanvasSusun';
import { MAKS_TEMPELAN, namaBagian, type Bagian, type NamaAset, type Susunan, type Tempelan } from '@/lib/susunan';
import type { InvitationEvent } from '@/types/interface';
import { uploadPhoto } from './ImageUploadField';
import { namaElemen } from './AlatSusun';

export type TempelanBaru = Pick<Tempelan, 'jenis' | 'isi' | 'lebar'> & Partial<Tempelan>;
/** Nama data saat aset diseret dari panel ke kanvas */
export const SERET = 'application/x-hiasan';

interface Props {
  invitationId: string;
  susunan: Susunan;
  bagian: Bagian[];
  events: InvitationEvent[];
  tema: string;
  onTambah: (item: TempelanBaru) => void;
  onPilih: (p: Pilihan) => void;
  onHapus: (p: Pilihan) => void;
  onUbah: (ubah: (s: Susunan) => Susunan) => void;
}

const tombol = 'flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white/10 px-3 text-sm font-semibold text-white hover:bg-white/20';

/** Ukuran gambar asli, untuk menyimpan perbandingan sisinya */
const rasioFoto = (url: string) => new Promise<number>((resolve) => {
  const img = new Image();
  img.onload = () => resolve(img.naturalHeight / img.naturalWidth || 1);
  img.onerror = () => resolve(1);
  img.src = url;
});

export default function EditorHiasan({ invitationId, susunan, bagian, events, tema, onTambah, onPilih, onHapus, onUbah }: Props) {
  const [kelompok, setKelompok] = useState('Cocok');
  const [mengunggah, setMengunggah] = useState(false);
  const penuh = susunan.tempelan.length >= MAKS_TEMPELAN;
  const aset = kelompok === 'Cocok' ? cocokTema(tema) : KELOMPOK_ASET.find((k) => k.nama === kelompok)!.isi;
  const diubah = susunan.geseran.filter((g) => g.tema === tema);
  const hilang = diubah.filter((g) => g.sembunyi);
  const tempat = (id: string) => {
    if (id === 'cover') return 'Pembuka';
    if (id === 'hero') return 'Paling atas';
    const b = bagian.find((x) => x.id === id);
    return b ? namaBagian(b, events) : 'Bagian yang sudah dihapus';
  };

  const unggah = async (file: File) => {
    setMengunggah(true);
    const lokal = URL.createObjectURL(file);
    try {
      const [rasio, url] = await Promise.all([rasioFoto(lokal), uploadPhoto(file, `invitations/${invitationId}/hiasan`, 'gambar')]);
      onTambah({ jenis: 'foto', isi: url, lebar: 40, rasio });
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Gambar gagal diunggah. Coba lagi ya.');
    } finally {
      URL.revokeObjectURL(lokal);
      setMengunggah(false);
    }
  };

  return (
    <div className='space-y-7'>
      <p className='text-sm text-gray-300'>Klik atau seret hiasan ke undangan. Nama, tanggal, dan foto di undangan juga bisa digeser.</p>

      <div className='grid grid-cols-2 gap-2'>
        <button onClick={() => onTambah({ jenis: 'teks', isi: 'Tulis di sini', lebar: 60, huruf: 'tema', ukuran: 7 })} disabled={penuh} className={`${tombol} disabled:opacity-40`}><Type size={18} aria-hidden='true' /> Teks</button>
        <label className={`${tombol} relative cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pink-500 ${penuh ? 'pointer-events-none opacity-40' : ''}`}>
          {mengunggah ? <Loader2 size={18} className='animate-spin' /> : <Upload size={18} aria-hidden='true' />} {mengunggah ? 'Mengunggah…' : 'Gambar sendiri'}
          <input type='file' accept='image/*' className='sr-only' disabled={mengunggah || penuh} onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) unggah(file);
          }} />
        </label>
      </div>
      {penuh && <p className='text-sm text-amber-300'>Sudah {MAKS_TEMPELAN} hiasan. Hapus salah satu dulu, supaya undangan tetap ringan di HP tamu.</p>}

      <div>
        <div role='group' aria-label='Jenis hiasan' className='scrollbar-hide -mx-4 mb-3 flex gap-x-4 overflow-x-auto px-4 md:-mx-5 md:px-5'>
          {['Cocok', ...KELOMPOK_ASET.map((k) => k.nama)].map((nama) => (
            <button key={nama} onClick={() => setKelompok(nama)} aria-pressed={kelompok === nama}
              className={`min-h-11 flex-shrink-0 whitespace-nowrap border-b-2 text-sm font-semibold ${kelompok === nama ? 'border-pink-500 text-white' : 'border-transparent text-gray-400 hover:text-white'}`}>
              {nama === 'Cocok' ? 'Cocok dengan tema' : nama}
            </button>
          ))}
        </div>
        <ul className='grid grid-cols-3 gap-2'>
          {aset.map(([n, nama]) => (
            <li key={n}>
              <button
                onClick={() => onTambah({ jenis: 'aset', isi: n, lebar: 34 })} disabled={penuh} aria-label={`Tambah ${nama}`} title={nama}
                draggable={!penuh}
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = 'copy';
                  e.dataTransfer.setData(SERET, JSON.stringify({ jenis: 'aset', isi: n, lebar: 34 }));
                }}
                className='flex aspect-square w-full items-center justify-center rounded-xl bg-[#ece8f4] p-2.5 hover:outline-2 hover:outline-pink-500 disabled:opacity-40'
              >
                <img src={`/images/aset/${n satisfies NamaAset}.webp`} alt='' loading='lazy' draggable={false} className='max-h-full max-w-full object-contain' />
              </button>
            </li>
          ))}
        </ul>
      </div>

      {susunan.tempelan.length > 0 && (
        <section>
          <h3 className='mb-1 font-semibold text-white'>Sudah ditempel <span className='font-normal text-gray-400'>({susunan.tempelan.length}/{MAKS_TEMPELAN})</span></h3>
          <ul>
            {susunan.tempelan.map((t) => (
              <li key={t.id} className='flex items-center gap-1'>
                <button onClick={() => onPilih({ jenis: 'tempel', id: t.id })} className='flex min-h-13 min-w-0 flex-1 items-center gap-3 rounded-xl px-1 text-left hover:bg-white/5'>
                  <span className='flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-[#ece8f4] p-1 text-[#1a1a1a]'>
                    {t.jenis === 'teks' ? <Type size={18} aria-hidden='true' /> : <img src={t.jenis === 'aset' ? `/images/aset/${t.isi}.webp` : t.isi} alt='' className='max-h-full max-w-full object-contain' />}
                  </span>
                  <span className='min-w-0'>
                    <span className='block truncate text-sm font-medium'>{t.jenis === 'teks' ? t.isi : t.jenis === 'foto' ? 'Gambar kamu' : namaAset(t.isi)}</span>
                    <span className='block truncate text-xs text-gray-400'>{tempat(t.bagian)}</span>
                  </span>
                </button>
                <button onClick={() => onHapus({ jenis: 'tempel', id: t.id })} aria-label='Hapus hiasan ini' className='flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl text-gray-400 hover:bg-white/5 hover:text-red-300'><Trash2 size={18} /></button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {hilang.length > 0 && (
        <section>
          <h3 className='mb-1 font-semibold text-white'>Disembunyikan</h3>
          <ul>
            {hilang.map((g) => (
              <li key={`${g.bagian}-${g.el}`} className='flex min-h-11 items-center justify-between gap-2 pl-1 text-sm'>
                <span className='min-w-0 truncate'>{namaElemen(g.el)} <span className='text-gray-400'>· {tempat(g.bagian)}</span></span>
                <button onClick={() => onUbah((s) => ({ ...s, geseran: s.geseran.filter((x) => !(x.tema === g.tema && x.bagian === g.bagian && x.el === g.el)) }))} className='flex min-h-11 items-center gap-2 rounded-xl px-3 font-semibold hover:bg-white/5'><Eye size={17} aria-hidden='true' /> Tampilkan</button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {diubah.length > 0 && (
        <button
          onClick={() => {
            onUbah((s) => ({ ...s, geseran: s.geseran.filter((g) => g.tema !== tema) }));
            toast.success('Letaknya kembali seperti asli. Hiasanmu tidak dihapus.');
          }}
          className='flex min-h-11 items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white'
        >
          <RotateCcw size={17} aria-hidden='true' /> Kembalikan ke letak asli tema
        </button>
      )}
    </div>
  );
}
