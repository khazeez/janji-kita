'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, CalendarPlus, ChevronDown, Eye, EyeOff, GripVertical, Image as ImageIcon, Images, Loader2, RotateCcw, Trash2, Type, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import { acaraDi, BAGIAN_BARU, MAKS_BAGIAN_BARU, namaBagian, type Bagian, type BagianBaru } from '@/lib/susunan';
import { getInvitationView } from '@/lib/invitation';
import { getPeople, hasGifts } from '@/theme/kit';
import type { AllInvitationData } from '@/types/interface';
import { TextField } from './fields';
import { discardPhoto, uploadPhoto } from './ImageUploadField';

interface Props {
  data: AllInvitationData;
  /** Urutan lengkap yang sedang tampil */
  bagian: Bagian[];
  diubah: boolean;
  onUbah: (bagian: Bagian[], kunci?: string) => void;
  /** Kembali ke urutan asli tema; bagian tambahan ikut dilepas */
  onAsli: () => void;
  onLihat: (id: string) => void;
  onBuka: (tab: 'event' | 'gallery' | 'story' | 'gift' | 'basic') => void;
}

const baru = (jenis: Bagian['jenis']) => BAGIAN_BARU.includes(jenis as BagianBaru);
const ikon = 'flex h-11 w-10 flex-shrink-0 items-center justify-center rounded-xl text-gray-400 hover:bg-white/5 hover:text-white disabled:opacity-25';

export default function EditorBagian({ data, bagian, diubah, onUbah, onAsli, onLihat, onBuka }: Props) {
  const view = getInvitationView(data);
  const { events } = view;
  const [terbuka, setTerbuka] = useState<string>();
  const [diseret, setDiseret] = useState<string>();
  const [tujuan, setTujuan] = useState<string>();
  const [mengunggah, setMengunggah] = useState(false);
  const terpisah = bagian.some((b) => b.acara);
  const jumlahBaru = bagian.filter((b) => baru(b.jenis)).length;

  const ubah = (id: string, isi: Partial<Bagian>, kunci = '') => onUbah(bagian.map((b) => (b.id === id ? { ...b, ...isi } : b)), kunci);
  const pindah = (id: string, ke: number) => {
    const satu = bagian.find((b) => b.id === id)!;
    const sisa = bagian.filter((b) => b.id !== id);
    onUbah([...sisa.slice(0, ke), satu, ...sisa.slice(ke)]);
    onLihat(id);
  };
  const tambah = (jenis: BagianBaru) => {
    const id = crypto.randomUUID();
    const akhir = bagian.findIndex((b) => b.jenis === 'closing');
    const di = akhir < 0 ? bagian.length : akhir;
    onUbah([...bagian.slice(0, di), { id, jenis }, ...bagian.slice(di)]);
    setTerbuka(id);
    onLihat(id);
  };
  const hapus = (b: Bagian) => {
    b.foto?.forEach(discardPhoto);
    onUbah(bagian.filter((x) => x.id !== b.id));
  };
  // Acara pertama tetap di bagian utama, sisanya mendapat bagian sendiri tepat di bawahnya
  const pisah = () => onUbah(bagian.flatMap((b) => (b.id !== 'events' ? [b] : [
    b, ...events.slice(1).map((e): Bagian => ({ id: `acara-${e.eventId}`, jenis: 'events', acara: e.eventId })),
  ])));
  const gabung = () => onUbah(bagian.filter((b) => !b.acara));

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

  /** Kenapa bagian ini belum terlihat di undangan, dan di mana mengisinya */
  const kosong = (b: Bagian): [string, (() => void)?] | null => {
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
  };
  const nama = (b: Bagian) => {
    const milik = terpisah && b.id === 'events' ? acaraDi(b, bagian, events) : [];
    if (b.jenis === 'people' && view.isWedding && !b.judul) return 'Mempelai';
    return milik.length === 1 ? namaBagian({ ...b, acara: milik[0].eventId }, events) : namaBagian(b, events);
  };

  return (
    <div className='space-y-7'>
      <p className='text-sm text-gray-300'>Sembunyikan bagian yang tidak perlu, atau ubah urutannya. Isinya tetap tersimpan.</p>

      <ul>
        {bagian.map((b, i) => {
          if (b.jenis === 'quote' && !view.isWedding) return null; // kutipan hanya untuk pernikahan
          const pesan = b.sembunyi ? null : kosong(b);
          const terkunci = b.jenis === 'closing';
          const buka = terbuka === b.id;
          const akhir = i >= bagian.length - (bagian.some((x) => x.jenis === 'closing') ? 2 : 1);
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
                if (diseret && diseret !== b.id) pindah(diseret, i);
                setTujuan(undefined);
              }}
              className={`rounded-xl ${tujuan === b.id && diseret !== b.id ? 'bg-pink-500/15' : ''} ${diseret === b.id ? 'opacity-40' : ''}`}
            >
              <div className='flex min-h-13 items-center'>
                <span
                  draggable={!terkunci} aria-hidden='true' title={terkunci ? 'Penutup selalu paling bawah' : 'Seret untuk memindahkan'}
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', b.id);
                    setDiseret(b.id);
                  }}
                  onDragEnd={() => { setDiseret(undefined); setTujuan(undefined); }}
                  className={`hidden h-11 w-7 items-center md:flex ${terkunci ? 'opacity-20' : 'cursor-grab text-gray-500 hover:text-white'}`}
                ><GripVertical size={18} /></span>
                <button onClick={() => { setTerbuka(buka ? undefined : b.id); if (!b.sembunyi) onLihat(b.id); }} aria-expanded={buka} className='flex min-h-11 min-w-0 flex-1 items-center gap-1.5 text-left'>
                  <span className='min-w-0'>
                    <span className={`block truncate font-medium ${b.sembunyi ? 'text-gray-500 line-through' : ''}`}>{nama(b)}</span>
                    {(pesan || b.sembunyi) && <span className='block truncate text-xs text-gray-400'>{b.sembunyi ? 'Disembunyikan' : pesan![0]}</span>}
                  </span>
                  <ChevronDown size={16} aria-hidden='true' className={`flex-shrink-0 text-gray-500 transition-transform ${buka ? 'rotate-180' : ''}`} />
                </button>
                <button onClick={() => pindah(b.id, i - 1)} disabled={i === 0 || terkunci} aria-label={`Naikkan ${nama(b)}`} className={ikon}><ArrowUp size={18} /></button>
                <button onClick={() => pindah(b.id, i + 1)} disabled={terkunci || akhir} aria-label={`Turunkan ${nama(b)}`} className={ikon}><ArrowDown size={18} /></button>
                {baru(b.jenis)
                  ? <button onClick={() => hapus(b)} aria-label={`Hapus ${nama(b)}`} className={`${ikon} hover:text-red-300`}><Trash2 size={18} /></button>
                  : <button onClick={() => ubah(b.id, { sembunyi: !b.sembunyi })} aria-pressed={!b.sembunyi} aria-label={`Tampilkan ${nama(b)}`} title={b.sembunyi ? 'Tampilkan' : 'Sembunyikan'} className={ikon}>{b.sembunyi ? <EyeOff size={18} /> : <Eye size={18} />}</button>}
              </div>

              {buka && (
                <div className='space-y-4 pb-5 pt-1 md:pl-7'>
                  {pesan?.[1] && <button onClick={pesan[1]} className='min-h-11 text-sm font-semibold text-pink-400 underline underline-offset-4'>Isi sekarang</button>}
                  <TextField label='Judul bagian (opsional)' placeholder={baru(b.jenis) ? 'Tanpa judul' : 'Ikut judul tema'} maxLength={80} value={b.judul || ''} onChange={(judul) => ubah(b.id, { judul }, `judul-${b.id}`)} />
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
                      <p className='text-sm text-gray-300'>{terpisah ? 'Tiap acara punya bagian sendiri, jadi bisa diatur satu-satu.' : `Ada ${events.length} acara di bagian ini.`}</p>
                      <button onClick={terpisah ? gabung : pisah} className='min-h-11 rounded-xl bg-white/10 px-4 text-sm font-semibold hover:bg-white/20'>{terpisah ? 'Gabungkan lagi' : 'Pisah tiap acara'}</button>
                    </div>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <section>
        <h3 className='mb-2 font-semibold text-white'>Tambah bagian</h3>
        <div className='grid grid-cols-2 gap-2'>
          {([['Acara', CalendarPlus, () => onBuka('event'), false], ['Teks', Type, () => tambah('teks'), true], ['Foto besar', ImageIcon, () => tambah('foto'), true], ['Galeri tambahan', Images, () => tambah('galeri'), true]] as const).map(([label, Ikon, klik, dibatasi]) => (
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
