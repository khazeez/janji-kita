'use client';

import { useState } from 'react';
import { CalendarPlus, Eye, EyeOff, GripVertical, Image as ImageIcon, Images, Loader2, RotateCcw, Trash2, Type, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { acaraDi, BAGIAN_BARU, MAKS_BAGIAN_BARU, namaBagian, type Bagian, type BagianBaru } from '@/lib/susunan';
import { getInvitationView } from '@/lib/invitation';
import { getPeople, hasGifts } from '@/theme/kit';
import type { AllInvitationData } from '@/types/interface';
import { TextField } from './fields';
import { discardPhoto, uploadPhoto } from './ImageUploadField';

export interface AturBagian {
  onUbah: (bagian: Bagian[], kunci?: string) => void;
  onPindah: (id: string, ke: number) => void;
  /** Bagian tambahan dihapus, bagian tema disembunyikan */
  onLepas: (b: Bagian) => void;
  onBuka: (tab: 'event' | 'gallery' | 'story' | 'gift' | 'basic') => void;
}
export const bagianBaru = (b: Bagian) => BAGIAN_BARU.includes(b.jenis as BagianBaru);

/** Kenapa bagian ini belum terlihat di undangan, dan di mana mengisinya */
function kosong(b: Bagian, bagian: Bagian[], data: AllInvitationData, onBuka: AturBagian['onBuka']): [string, (() => void)?] | null {
  const view = getInvitationView(data);
  const { events } = view;
  const u = data.invitationDataUser;
  if (b.jenis === 'story' && !u.loveStory?.some((m) => m?.title?.trim() || m?.description?.trim())) return ['Belum ada cerita', () => onBuka('story')];
  if (b.jenis === 'gallery' && view.photos.length < 2) return ['Butuh minimal 2 foto', () => onBuka('gallery')];
  if (b.jenis === 'photo' && !view.photos.length) return ['Belum ada foto', () => onBuka('gallery')];
  if (b.jenis === 'gift' && !hasGifts(data.invitationGift)) return ['Belum ada rekening atau alamat', () => onBuka('gift')];
  if (b.jenis === 'people' && !getPeople(data, view).length) return ['Belum diisi', () => onBuka('basic')];
  if (b.jenis === 'events' && !acaraDi(b, bagian, events).length) return ['Semua acaranya sudah punya bagian sendiri'];
  if ((b.jenis === 'foto' || b.jenis === 'galeri') && !b.foto?.length) return ['Belum ada foto'];
  if (b.jenis === 'teks' && !b.teks && !b.judul) return ['Belum ditulis'];
  return null;
}

/** Isian milik satu bagian: judul, teks, foto tambahan, dan pembagian acara */
export function IsiBagian({ b, data, bagian, onUbah, onBuka }: { b: Bagian; data: AllInvitationData; bagian: Bagian[] } & AturBagian) {
  const { events } = getInvitationView(data);
  const [mengunggah, setMengunggah] = useState(false);
  const terpisah = bagian.some((x) => x.acara);
  const pesan = kosong(b, bagian, data, onBuka);
  const ubah = (id: string, isi: Partial<Bagian>, kunci = '') => onUbah(bagian.map((x) => (x.id === id ? { ...x, ...isi } : x)), kunci);
  // Acara pertama tetap di bagian utama, sisanya mendapat bagian sendiri tepat di bawahnya
  const pisah = () => onUbah(bagian.flatMap((x) => (x.id !== 'events' ? [x] : [
    x, ...events.slice(1).map((e): Bagian => ({ id: `acara-${e.eventId}`, jenis: 'events', acara: e.eventId })),
  ])));
  const gabung = () => onUbah(bagian.filter((x) => !x.acara));

  const unggah = async (b: Bagian, files: File[]) => {
    setMengunggah(true);
    try {
      const muat = b.jenis === 'foto' ? 1 : 12 - (b.foto?.length || 0);
      if (files.length > muat && b.jenis !== 'foto') toast.info('Satu galeri tambahan memuat paling banyak 12 foto.');
      const url: string[] = [];
      for (const file of files.slice(0, muat)) url.push(await uploadPhoto(file, `invitations/${data.invitationId}/bagian`, 'foto'));
      if (b.jenis === 'foto') b.foto?.forEach(discardPhoto);
      ubah(b.id, { foto: b.jenis === 'foto' ? url : [...(b.foto || []), ...url] });
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Foto gagal diunggah. Coba lagi ya.');
    } finally {
      setMengunggah(false);
    }
  };


  return (
    <div className='space-y-4'>
      {pesan && <p className='text-sm text-amber-300'>{pesan[0]}. {pesan[1] && <button onClick={pesan[1]} className='min-h-11 font-semibold underline underline-offset-4'>Isi sekarang</button>}</p>}
      <TextField label='Judul bagian' placeholder={bagianBaru(b) ? 'Tanpa judul' : 'Ikut judul tema'} maxLength={80} value={b.judul || ''} onChange={(judul) => ubah(b.id, { judul }, `judul-${b.id}`)} />
      {b.jenis === 'teks' && <TextField label='Isi teks' multiline placeholder='Misalnya: dress code putih dan krem, ya.' maxLength={1000} value={b.teks || ''} onChange={(teks) => ubah(b.id, { teks }, `teks-${b.id}`)} />}
      {(b.jenis === 'foto' || b.jenis === 'galeri') && (
        <div className='space-y-3'>
          {!!b.foto?.length && (
            <ul className='grid grid-cols-3 gap-2'>
              {b.foto.map((url, n) => (
                <li key={url} className='relative aspect-square overflow-hidden rounded-xl'>
                  <img src={url} alt={`Foto ${n + 1}`} className='h-full w-full object-cover' />
                  <button onClick={() => { discardPhoto(url); ubah(b.id, { foto: b.foto!.filter((f) => f !== url) }); }} aria-label={`Hapus foto ${n + 1}`} className='absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-lg bg-black/70 text-white hover:bg-red-600'><X size={18} /></button>
                </li>
              ))}
            </ul>
          )}
          <label className='relative flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold hover:bg-white/20 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pink-500'>
            {mengunggah ? <Loader2 size={18} className='animate-spin' /> : <Upload size={18} aria-hidden='true' />}
            {mengunggah ? 'Mengunggah…' : b.jenis === 'foto' && b.foto?.length ? 'Ganti foto' : 'Pilih foto'}
            <input type='file' accept='image/*' multiple={b.jenis === 'galeri'} className='sr-only' disabled={mengunggah} onChange={(e) => {
              const files = [...(e.target.files || [])];
              e.target.value = '';
              if (files.length) unggah(b, files);
            }} />
          </label>
        </div>
      )}
      {b.id === 'events' && events.length > 1 && (
        <div className='space-y-2'>
          <p className='text-sm text-gray-300'>{terpisah ? 'Tiap acara punya bagian sendiri.' : `Ada ${events.length} acara di bagian ini.`}</p>
          <button onClick={terpisah ? gabung : pisah} className='min-h-11 rounded-xl bg-white/10 px-4 text-sm font-semibold hover:bg-white/20'>{terpisah ? 'Gabungkan lagi' : 'Pisah tiap acara'}</button>
        </div>
      )}
    </div>
  );
}

const ikon = 'flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl text-gray-400 hover:bg-white/5 hover:text-white';

interface Props {
  data: AllInvitationData;
  /** Urutan lengkap yang sedang tampil */
  bagian: Bagian[];
  diubah: boolean;
  /** Kembali ke urutan asli tema; bagian tambahan ikut dilepas */
  onAsli: () => void;
  onPilih: (id: string) => void;
  atur: AturBagian;
}

export default function EditorBagian({ data, bagian, diubah, onAsli, onPilih, atur }: Props) {
  const view = getInvitationView(data);
  const { events } = view;
  const [diseret, setDiseret] = useState<string>();
  const [tujuan, setTujuan] = useState<string>();
  const terpisah = bagian.some((b) => b.acara);
  const jumlahBaru = bagian.filter(bagianBaru).length;

  const tambah = (jenis: BagianBaru) => {
    const id = crypto.randomUUID();
    const akhir = bagian.findIndex((b) => b.jenis === 'closing');
    const di = akhir < 0 ? bagian.length : akhir;
    atur.onUbah([...bagian.slice(0, di), { id, jenis }, ...bagian.slice(di)]);
    onPilih(id);
  };
  const nama = (b: Bagian) => {
    const milik = terpisah && b.id === 'events' ? acaraDi(b, bagian, events) : [];
    if (b.jenis === 'people' && view.isWedding && !b.judul) return 'Mempelai';
    return milik.length === 1 ? namaBagian({ ...b, acara: milik[0].eventId }, events) : namaBagian(b, events);
  };
  const baris = 'flex min-h-12 min-w-0 flex-1 flex-col justify-center text-left font-medium hover:underline';

  return (
    <div className='space-y-7'>
      <ul>
        {([['cover', 'Pembuka'], ['hero', 'Paling atas']] as const).map(([id, label]) => (
          <li key={id} className='flex items-center'><span className='hidden w-7 md:block' /><button onClick={() => onPilih(id)} className={baris}>{label}</button></li>
        ))}
        {bagian.map((b, i) => {
          if (b.jenis === 'quote' && !view.isWedding) return null; // kutipan hanya untuk pernikahan
          const pesan = b.sembunyi ? null : kosong(b, bagian, data, atur.onBuka);
          const terkunci = b.jenis === 'closing';
          return (
            <li
              key={b.id}
              onDragOver={(e) => {
                if (!diseret || terkunci) return;
                e.preventDefault();
                setTujuan(b.id);
              }}
              onDrop={(e) => {
                e.preventDefault();
                if (diseret && diseret !== b.id) atur.onPindah(diseret, i);
                setTujuan(undefined);
              }}
              className={`flex items-center rounded-xl ${tujuan === b.id && diseret !== b.id ? 'bg-pink-500/15' : ''} ${diseret === b.id ? 'opacity-40' : ''}`}
            >
              <span
                draggable={!terkunci} aria-hidden='true' title={terkunci ? 'Penutup selalu paling bawah' : 'Seret untuk memindahkan'}
                onDragStart={(e) => {
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', b.id);
                  setDiseret(b.id);
                }}
                onDragEnd={() => { setDiseret(undefined); setTujuan(undefined); }}
                className={`hidden h-11 w-7 items-center md:flex ${terkunci ? 'invisible' : 'cursor-grab text-gray-500 hover:text-white'}`}
              ><GripVertical size={18} /></span>
              <button onClick={() => onPilih(b.id)} disabled={b.sembunyi} className={`${baris} ${b.sembunyi ? 'text-gray-500 no-underline!' : ''}`}>
                <span className='block max-w-full truncate'>{nama(b)}</span>
                {pesan && <span className='block max-w-full truncate text-xs font-normal text-gray-400'>{pesan[0]}</span>}
              </button>
              {bagianBaru(b)
                ? <button onClick={() => atur.onLepas(b)} aria-label={`Hapus ${nama(b)}`} title='Hapus' className={`${ikon} hover:text-red-300`}><Trash2 size={18} /></button>
                : <button onClick={() => (b.sembunyi ? atur.onUbah(bagian.map((x) => (x.id === b.id ? { ...x, sembunyi: false } : x))) : atur.onLepas(b))} aria-pressed={!b.sembunyi} aria-label={`Tampilkan ${nama(b)}`} title={b.sembunyi ? 'Tampilkan' : 'Sembunyikan'} className={ikon}>{b.sembunyi ? <EyeOff size={18} /> : <Eye size={18} />}</button>}
            </li>
          );
        })}
      </ul>

      <section>
        <h3 className='mb-2 font-semibold text-white'>Tambah bagian</h3>
        <div className='grid grid-cols-2 gap-2'>
          {([['Acara', CalendarPlus, () => atur.onBuka('event'), false], ['Teks', Type, () => tambah('teks'), true], ['Foto besar', ImageIcon, () => tambah('foto'), true], ['Galeri tambahan', Images, () => tambah('galeri'), true]] as const).map(([label, Ikon, klik, dibatasi]) => (
            <button key={label} onClick={klik} disabled={dibatasi && jumlahBaru >= MAKS_BAGIAN_BARU} className='flex min-h-12 items-center gap-2 rounded-xl bg-white/10 px-3 text-sm font-semibold hover:bg-white/20 disabled:opacity-40'><Ikon size={18} aria-hidden='true' /> {label}</button>
          ))}
        </div>
        {jumlahBaru >= MAKS_BAGIAN_BARU && <p className='mt-2 text-sm text-gray-400'>Bagian tambahan paling banyak {MAKS_BAGIAN_BARU}.</p>}
      </section>

      {diubah && !jumlahBaru && (
        <button onClick={onAsli} className='flex min-h-11 items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white'><RotateCcw size={17} aria-hidden='true' /> Kembalikan urutan asli tema</button>
      )}
    </div>
  );
}
