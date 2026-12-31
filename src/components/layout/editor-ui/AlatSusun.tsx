'use client';

import { BringToFront, Check, CopyPlus, EyeOff, FlipHorizontal2, Group, Minus, Plus, RotateCcw, RotateCw, SendToBack, Trash2, TriangleAlert, type LucideIcon } from 'lucide-react';
import { bisaDiwarnai, namaAset } from '@/lib/asetHiasan';
import { cariEl, dasarGeser, indukDari, layarKanvas, ubahGeseran, ubahTempelan, type Pilihan } from '@/lib/kanvasSusun';
import type { Susunan, Tempelan } from '@/lib/susunan';
import { inputClass } from './fields';

const HURUF: Record<NonNullable<Tempelan['huruf']>, string> = { tema: 'Huruf judul tema', isi: 'Huruf isi tema', sambung: 'Sambung', tangan: 'Tulisan tangan', klasik: 'Klasik' };
const WARNA: [string, string][] = [['ink', 'Warna tulisan tema'], ['accent', 'Warna aksen tema'], ['#ffffff', 'Putih'], ['#1a1a1a', 'Hitam'], ['#b8893b', 'Emas'], ['#b3203a', 'Merah'], ['#2f5d50', 'Hijau']];
const NAMA_EL: [RegExp, string][] = [
  [/^nama/, 'Nama'], [/^judul/, 'Judul'], [/^tanggal/, 'Tanggal'], [/^foto/, 'Foto'], [/^galeri/, 'Semua foto'], [/^orang/, 'Kartu profil'], [/^acara/, 'Kartu acara'], [/^momen/, 'Satu momen'],
  [/^cerita/, 'Semua cerita'], [/^tombol/, 'Tombol'], [/^hitung/, 'Hitung mundur'], [/^kalender/, 'Kalender'], [/^hadiah/, 'Daftar hadiah'], [/^tamu/, 'Nama tamu'], [/^salam/, 'Salam'], [/^kutipan/, 'Kutipan'], [/^label/, 'Label'],
];
export const namaElemen = (el: string) => NAMA_EL.find(([pola]) => pola.test(el))?.[1] || 'Tulisan';
export const namaPilihan = (p: Pilihan, s: Susunan) => {
  if (p.jenis === 'geser') return namaElemen(p.el);
  const t = s.tempelan.find((i) => i.id === p.id);
  return !t ? 'Hiasan' : t.jenis === 'teks' ? 'Teks tambahan' : t.jenis === 'foto' ? 'Gambar kamu' : namaAset(t.isi);
};

interface Props {
  pilihan: Pilihan;
  susunan: Susunan;
  tema: string;
  menutupi: boolean;
  onPilih: (p?: Pilihan) => void;
  onUbah: (ubah: (s: Susunan) => Susunan, kunci?: string) => void;
  onHapus: () => void;
  onGandakan: () => void;
}

function Tombol({ ikon: Ikon, label, onClick, merah }: { ikon: LucideIcon; label: string; onClick: () => void; merah?: boolean }) {
  return (
    <button type='button' onClick={onClick} aria-label={label} title={label}
      className={`flex h-11 w-[42px] flex-shrink-0 items-center justify-center rounded-xl hover:bg-white/10 ${merah ? 'text-red-300' : 'text-gray-200'}`}>
      <Ikon size={19} aria-hidden='true' />
    </button>
  );
}

/** Tombol untuk hiasan atau bagian tema yang sedang terpilih di kanvas */
export default function AlatSusun({ pilihan: p, susunan, tema, menutupi, onPilih, onUbah, onHapus, onGandakan }: Props) {
  const layar = layarKanvas();
  const t = p.jenis === 'tempel' ? susunan.tempelan.find((i) => i.id === p.id) : undefined;
  const g = p.jenis === 'geser' ? susunan.geseran.find((i) => i.tema === tema && i.bagian === p.bagian && i.el === p.el) : undefined;
  if (p.jenis === 'tempel' && !t) return null;
  const el = layar && cariEl(layar, p);
  const induk = layar ? indukDari(layar, p) : undefined;
  const bisaWarna = t ? t.jenis === 'teks' || (t.jenis === 'aset' && bisaDiwarnai(t.isi)) : !!el?.textContent?.trim() && !el.querySelector('img, button, a, .k-button') && !el.matches('.k-button');
  const warna = t?.warna || g?.warna;

  const atur = (isi: { k?: number; putar?: number; warna?: string }) => {
    if (t) {
      const k = isi.k || 1;
      onUbah((s) => ubahTempelan(s, t.id, {
        ...(isi.k && { lebar: Math.min(Math.max(t.lebar * k, 4), 150), ...(t.ukuran && { ukuran: Math.min(Math.max(t.ukuran * k, 2.5), 30) }) }),
        ...(isi.putar && { putar: ((t.putar || 0) + isi.putar + 540) % 360 - 180 }), ...('warna' in isi && { warna: isi.warna }),
      }), isi.warna ? `warna-${t.id}` : '');
    } else if (p.jenis === 'geser' && layar) {
      const dasar = dasarGeser(layar, susunan, tema, p);
      onUbah((s) => ubahGeseran(s, tema, p, {
        ...dasar, ...(isi.k && { skala: Math.min(Math.max(dasar.skala * isi.k, 0.3), 3) }),
        ...(isi.putar && { putar: (dasar.putar + isi.putar + 540) % 360 - 180 }), ...('warna' in isi && { warna: isi.warna }),
      }), isi.warna ? `warna-${p.el}` : '');
    }
  };

  return (
    <div className='p-2.5'>
      <div className='flex items-center gap-2'>
        <p className='min-w-0 flex-1 truncate pl-1.5 text-sm font-semibold'>{namaPilihan(p, susunan)}</p>
        <button type='button' onClick={() => onPilih(undefined)} aria-label='Selesai' title='Selesai' className='flex h-11 w-11 items-center justify-center rounded-xl text-pink-400 hover:bg-white/10'><Check size={22} /></button>
      </div>
      {t?.jenis === 'teks' && (
        <div className='mb-1.5 space-y-2'>
          <textarea
            aria-label='Tulisannya' rows={2} maxLength={300} value={t.isi} className={`${inputClass} resize-none py-2!`}
            onChange={(e) => onUbah((s) => ubahTempelan(s, t.id, { isi: e.target.value || ' ' }), `teks-${t.id}`)}
          />
          <select aria-label='Jenis huruf' value={t.huruf || 'tema'} onChange={(e) => onUbah((s) => ubahTempelan(s, t.id, { huruf: e.target.value as Tempelan['huruf'] }))} className={`${inputClass} py-2! [&>option]:bg-gray-900`}>
            {Object.entries(HURUF).map(([nilai, nama]) => <option key={nilai} value={nilai}>{nama}</option>)}
          </select>
        </div>
      )}
      <div className='flex flex-wrap'>
        <Tombol ikon={Minus} label='Perkecil' onClick={() => atur({ k: 1 / 1.1 })} />
        <Tombol ikon={Plus} label='Perbesar' onClick={() => atur({ k: 1.1 })} />
        <Tombol ikon={RotateCw} label='Putar 15 derajat' onClick={() => atur({ putar: 15 })} />
        {t ? (
          <>
            {t.jenis !== 'teks' && <Tombol ikon={FlipHorizontal2} label='Balik kiri-kanan' onClick={() => onUbah((s) => ubahTempelan(s, t.id, { balik: !t.balik }))} />}
            <Tombol ikon={t.belakang ? BringToFront : SendToBack} label={t.belakang ? 'Bawa ke depan isi' : 'Taruh di belakang isi'} onClick={() => onUbah((s) => ubahTempelan(s, t.id, { belakang: !t.belakang }))} />
            <Tombol ikon={CopyPlus} label='Gandakan' onClick={onGandakan} />
            <Tombol ikon={Trash2} label='Hapus' onClick={onHapus} merah />
          </>
        ) : (
          <>
            {induk && <Tombol ikon={Group} label='Pilih satu blok' onClick={() => onPilih(induk)} />}
            <Tombol ikon={EyeOff} label='Sembunyikan' onClick={onHapus} />
            {g && p.jenis === 'geser' && <Tombol ikon={RotateCcw} label='Kembalikan ke letak asli' onClick={() => onUbah((s) => ubahGeseran(s, tema, p, null))} />}
          </>
        )}
      </div>
      {bisaWarna && (
        <div role='group' aria-label='Warna' className='flex flex-wrap items-center'>
          {WARNA.map(([nilai, nama]) => (
            <button key={nilai} type='button' onClick={() => atur({ warna: nilai })} aria-label={nama} title={nama} aria-pressed={warna === nilai} className='flex h-11 w-9 items-center justify-center'>
              <span className={`h-6 w-6 rounded-full border border-white/40 ${warna === nilai ? 'outline-2 outline-offset-2 outline-pink-500' : ''}`} style={{ background: nilai.startsWith('#') ? nilai : warnaTema(nilai) }} />
            </button>
          ))}
          <label className='flex h-11 w-11 cursor-pointer items-center justify-center' title='Warna lain'>
            <input type='color' aria-label='Warna lain' value={warna?.startsWith('#') ? warna : '#e0166f'} onChange={(e) => atur({ warna: e.target.value })} className='h-7 w-7 cursor-pointer rounded-full bg-transparent' />
          </label>
        </div>
      )}
      {menutupi && <p role='status' className='flex items-center gap-2 px-1.5 pb-1 text-sm text-amber-300'><TriangleAlert size={16} className='flex-shrink-0' aria-hidden='true' /> Menutupi tulisan lain. Geser sedikit atau taruh di belakang.</p>}
    </div>
  );
}

function warnaTema(nama: string) {
  const tema = layarKanvas()?.querySelector('.tema');
  return tema ? getComputedStyle(tema).getPropertyValue(`--${nama}`) : undefined;
}
