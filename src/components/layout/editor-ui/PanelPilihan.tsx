'use client';

import type { ReactNode } from 'react';
import {
  ArrowDown, ArrowUp, Bold, BringToFront, CopyPlus, Eye, EyeOff, FlipHorizontal2, Group, Italic, Layers, RotateCcw, SendToBack, Trash2, TriangleAlert,
} from 'lucide-react';
import { bisaDiwarnai } from '@/lib/asetHiasan';
import {
  cariEl, dasarGeser, elemenDi, hiasanTema, indukDari, latarDi, layarKanvas, samaPilihan, ubahGeseran, ubahLatar, ubahTempelan, ubahTulisan, type Pilihan, type PilihanGeser,
} from '@/lib/kanvasSusun';
import { namaElemen, namaPilihan } from '@/lib/namaElemen';
import type { Bagian, Geseran, Rata, Susunan } from '@/lib/susunan';
import type { AllInvitationData } from '@/types/interface';
import { PILIH_RATA, useAturLatar } from './AturLatar';
import { bagianBaru, IsiBagian, type AturBagian } from './EditorBagian';
import { inputClass } from './fields';
import { Baris, IkonTombol, KelompokAtur, Penggeser, PilihHuruf, PilihWarna, TombolSelesai, type Kelompok } from './kontrol';

interface Props {
  pilihan: Pilihan;
  data: AllInvitationData;
  susunan: Susunan;
  bagian: Bagian[];
  tema: string;
  isDesktop: boolean;
  menutupi: boolean;
  /** Isian data (nama, tanggal, foto) di elemen yang terpilih */
  isian?: ReactNode;
  /** Yang bertumpuk di titik yang sama */
  tumpukan: Pilihan[];
  kelompok: string;
  onKelompok: (id: string) => void;
  onPilih: (p?: Pilihan) => void;
  onUbah: (ubah: (s: Susunan) => Susunan, kunci?: string) => void;
  onHapus: () => void;
  onGandakan: () => void;
  atur: AturBagian;
}

/** Pengaturan untuk yang sedang terpilih di kanvas: elemen tema, hiasan sendiri, atau satu bagian */
export default function PanelPilihan(props: Props) {
  const { pilihan: p, data, susunan, bagian, isDesktop, menutupi, tumpukan, onPilih, onUbah, onHapus, onGandakan } = props;
  const layar = layarKanvas();
  const induk = layar && p.jenis === 'geser' ? indukDari(layar, p) : undefined;
  const lain = tumpukan.length > 1 ? tumpukan[(tumpukan.findIndex((t) => samaPilihan(t, p)) + 1) % tumpukan.length] : undefined;
  const Isi = p.jenis === 'bagian' ? PanelBagian : p.jenis === 'tempel' ? PanelTempel : PanelElemen;

  return (
    <div data-panel-pilihan className={isDesktop ? 'flex min-h-0 flex-1 flex-col' : 'px-4 pb-1 pt-1.5'}>
      <div className={isDesktop ? 'flex flex-shrink-0 items-center border-b border-white/10 py-1 pl-5 pr-2' : 'flex items-center'}>
        <h2 className={`min-w-0 flex-1 truncate ${isDesktop ? 'judul text-2xl' : 'text-base font-semibold'}`}>{namaPilihan(p, susunan, bagian, data.invitationEvent || [])}</h2>
        {induk && <IkonTombol ikon={Group} label={`Pilih ${namaPilihan(induk, susunan, bagian, data.invitationEvent || []).toLowerCase()}`} onClick={() => onPilih(induk)} />}
        {lain && !samaPilihan(lain, p) && <IkonTombol ikon={Layers} label='Pilih yang di bawahnya' onClick={() => onPilih(lain)} />}
        {p.jenis === 'tempel' && <IkonTombol ikon={CopyPlus} label='Gandakan' onClick={onGandakan} />}
        {p.jenis === 'tempel' && <IkonTombol ikon={Trash2} label='Hapus' onClick={onHapus} merah />}
        {p.jenis === 'geser' && <IkonTombol ikon={EyeOff} label='Sembunyikan' onClick={onHapus} />}
        <TombolSelesai onClick={() => onPilih(undefined)} />
      </div>
      <div className={isDesktop ? 'min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 pb-10' : ''}>
        {menutupi && <p role='status' className='mb-3 flex items-center gap-2 text-sm text-amber-300'><TriangleAlert size={16} className='flex-shrink-0' aria-hidden='true' /> Menutupi tulisan lain.</p>}
        <Isi key={JSON.stringify(p)} {...props} onUbah={onUbah} />
      </div>
    </div>
  );
}

const batasi = (n: number, a: number, b: number) => Math.min(Math.max(n, a), b);

function PanelTempel({ pilihan, susunan, onUbah, kelompok, onKelompok, isDesktop }: Props) {
  const id = pilihan.jenis === 'tempel' ? pilihan.id : '';
  const t = susunan.tempelan.find((i) => i.id === id);
  if (!t) return null;
  const ubah = (isi: Partial<typeof t>, kunci?: string) => onUbah((s) => ubahTempelan(s, id, isi), kunci && `${kunci}-${id}`);
  const daftar: Kelompok[] = [
    ...(t.jenis === 'teks' ? [{ id: 'isi', label: 'Tulisan', isi: (
      <div className='space-y-2'>
        <textarea aria-label='Tulisannya' rows={2} maxLength={300} value={t.isi} onChange={(e) => ubah({ isi: e.target.value || ' ' }, 'teks')} className={`${inputClass} resize-none py-2!`} />
        <PilihHuruf label='Huruf' asli={false} nilai={t.huruf || 'tema'} onUbah={(huruf) => ubah({ huruf })} />
        <Penggeser label='Lebar kolom' nilai={t.lebar} min={10} maks={100} onUbah={(lebar) => ubah({ lebar }, 'lebar')} />
      </div>
    ) }] : []),
    ...(t.jenis === 'teks' || (t.jenis === 'aset' && bisaDiwarnai(t.isi)) ? [{ id: 'warna', label: 'Warna', isi: <PilihWarna label='Warna' nilai={t.warna} onUbah={(warna) => ubah({ warna }, 'warna')} /> }] : []),
    { id: 'letak', label: 'Ukuran dan letak', isi: (
      <>
        {t.jenis === 'teks'
          ? <Penggeser label='Ukuran' nilai={t.ukuran || 6} min={2.5} maks={30} langkah={0.5} onUbah={(ukuran) => ubah({ ukuran }, 'ukuran')} />
          : <Penggeser label='Ukuran' nilai={t.lebar} min={4} maks={150} onUbah={(lebar) => ubah({ lebar }, 'ukuran')} />}
        <Penggeser label='Putar' nilai={t.putar || 0} min={-180} maks={180} satuan='°' onUbah={(putar) => ubah({ putar }, 'putar')} />
        <Baris label='Susunan'>
          {t.jenis !== 'teks' && <IkonTombol ikon={FlipHorizontal2} label='Balik kiri-kanan' aktif={!!t.balik} onClick={() => ubah({ balik: !t.balik })} />}
          <IkonTombol ikon={SendToBack} label='Taruh di belakang isi' aktif={!!t.belakang} onClick={() => ubah({ belakang: true })} />
          <IkonTombol ikon={BringToFront} label='Taruh di depan isi' aktif={!t.belakang} onClick={() => ubah({ belakang: false })} />
        </Baris>
      </>
    ) },
  ];
  return <KelompokAtur kelompok={daftar} aktif={kelompok} onAktif={onKelompok} isDesktop={isDesktop} />;
}

function PanelElemen({ pilihan, susunan, bagian, tema, onUbah, isian, kelompok, onKelompok, isDesktop, atur }: Props) {
  const p = pilihan as PilihanGeser;
  const layar = layarKanvas();
  const el = layar && cariEl(layar, p);
  const g = susunan.geseran.find((i) => i.tema === tema && i.bagian === p.bagian && i.el === p.el);
  const tersimpan = susunan.tulisan.find((t) => t.bagian === p.bagian && t.el === p.el)?.isi;
  const b = bagian.find((x) => x.id === p.bagian);
  // Judul bagian dan bagian teks buatan sendiri punya tempat simpannya sendiri
  const milikBagian = b && (p.el === 'judul' ? 'judul' : b.jenis === 'teks' && p.el === 'isi' ? 'teks' : undefined);
  const nilaiTulis = milikBagian && b[milikBagian] !== undefined ? b[milikBagian] : tersimpan ?? (el?.dataset.tulis || el?.textContent || '');
  const tulis = (isi: string) => (milikBagian ? atur.onUbah(bagian.map((x) => (x.id === b!.id ? { ...x, [milikBagian]: isi || ' ' } : x)), `tulis-${b!.id}-${p.el}`)
    : onUbah((s) => ubahTulisan(s, p.bagian, p.el, isi), `tulis-${p.bagian}-${p.el}`));

  const tombol = !!el?.matches('button, a');
  const foto = /^foto/.test(p.el);
  const berteks = !foto && !!el?.textContent?.trim() && (!hiasanTema(p) || el.dataset.tulis !== undefined);
  const dasar = layar && el ? dasarGeser(layar, susunan, tema, p) : { x: 0, y: 0, skala: 1, putar: 0 };
  const ubah = (isi: Partial<Geseran>, kunci?: string) => onUbah((s) => ubahGeseran(s, tema, p, isi), kunci && `${kunci}-${p.bagian}-${p.el}`);
  const gaya = el && getComputedStyle(el);
  const tebal = g?.tebal ? g.tebal === 'ya' : Number(gaya?.fontWeight) >= 600;
  const miring = g?.miring ? g.miring === 'ya' : gaya?.fontStyle === 'italic';

  const daftar: Kelompok[] = [
    ...(isian || el?.dataset.tulis !== undefined ? [{ id: 'isi', label: foto ? 'Foto' : 'Isi', isi: isian || (
      <textarea aria-label='Tulisannya' rows={nilaiTulis.length > 60 ? 4 : 2} maxLength={milikBagian === 'judul' ? 80 : 1000} value={nilaiTulis} onChange={(e) => tulis(e.target.value)} className={`${inputClass} resize-none py-2!`} />
    ) }] : []),
    ...(berteks ? [{ id: 'huruf', label: 'Huruf', isi: (
      <div className='space-y-2'>
        <PilihHuruf label='Jenis' nilai={g?.huruf} onUbah={(huruf) => ubah({ huruf })} />
        <Baris label='Gaya'>
          <IkonTombol ikon={Bold} label='Tebal' aktif={tebal} onClick={() => ubah({ tebal: tebal ? 'tidak' : 'ya' })} />
          <IkonTombol ikon={Italic} label='Miring' aktif={miring} onClick={() => ubah({ miring: miring ? 'tidak' : 'ya' })} />
          {!tombol && PILIH_RATA.map(([r, ikon, nama]) => <IkonTombol key={r} ikon={ikon} label={nama} aktif={g?.rata === r} onClick={() => ubah({ rata: g?.rata === r ? undefined : (r as Rata) })} />)}
        </Baris>
        {!tombol && <Penggeser label='Lebar kolom' nilai={g?.lebar ?? Math.min((el?.offsetWidth || 280) / 3.6, 100)} min={10} maks={100} onUbah={(lebar) => ubah({ lebar }, 'lebar')} />}
      </div>
    ) }] : []),
    { id: 'warna', label: 'Warna', isi: (
      <>
        {berteks && <PilihWarna label='Tulisan' nilai={g?.warna} onUbah={(warna) => ubah({ warna }, 'warna')} />}
        {!foto && <PilihWarna label={tombol ? 'Tombol' : 'Latar'} nilai={g?.latar} onUbah={(latar) => ubah({ latar }, 'latar')} />}
        <Penggeser label='Kepekatan' nilai={(g?.pudar ?? 1) * 100} min={10} maks={100} satuan='%' onUbah={(n) => ubah({ pudar: n < 100 ? n / 100 : undefined }, 'pudar')} />
      </>
    ) },
    { id: 'letak', label: 'Ukuran dan letak', isi: (
      <>
        <Penggeser label='Ukuran' nilai={dasar.skala * 100} min={30} maks={300} langkah={5} satuan='%' onUbah={(n) => ubah({ ...dasar, skala: batasi(n / 100, 0.3, 3) }, 'skala')} />
        <Penggeser label='Putar' nilai={dasar.putar} min={-180} maks={180} satuan='°' onUbah={(putar) => ubah({ ...dasar, putar }, 'putar')} />
        {foto && <Penggeser label='Sudut bulat' nilai={g?.lengkung ?? 0} min={0} maks={50} satuan='%' onUbah={(lengkung) => ubah({ lengkung }, 'lengkung')} />}
        <Baris label='Susunan'>
          {!berteks && <IkonTombol ikon={FlipHorizontal2} label='Balik kiri-kanan' aktif={!!g?.balik} onClick={() => ubah({ balik: !g?.balik })} />}
          <IkonTombol ikon={SendToBack} label='Taruh di belakang' aktif={g?.lapis === 'belakang'} onClick={() => ubah({ lapis: g?.lapis === 'belakang' ? undefined : 'belakang' })} />
          <IkonTombol ikon={BringToFront} label='Taruh di depan' aktif={g?.lapis === 'depan'} onClick={() => ubah({ lapis: g?.lapis === 'depan' ? undefined : 'depan' })} />
        </Baris>
        {(g || tersimpan !== undefined) && (
          <button type='button' onClick={() => onUbah((s) => ubahTulisan(ubahGeseran(s, tema, p, null), p.bagian, p.el, null))} className='flex min-h-11 items-center gap-2 text-sm font-semibold text-gray-300 hover:text-white'><RotateCcw size={17} aria-hidden='true' /> Kembalikan seperti asli</button>
        )}
      </>
    ) },
  ];
  return <KelompokAtur kelompok={daftar} aktif={kelompok} onAktif={onKelompok} isDesktop={isDesktop} />;
}

function PanelBagian({ pilihan, data, susunan, bagian, tema, onUbah, onPilih, kelompok, onKelompok, isDesktop, atur }: Props) {
  const id = (pilihan as { bagian: string }).bagian;
  const latar = useAturLatar({ id, susunan, tema, invitationId: data.invitationId, onUbah });
  const layar = layarKanvas();
  const at = bagian.findIndex((b) => b.id === id);
  const b = bagian[at];
  const punya = latarDi(susunan, tema, id);
  const semua = id !== 'cover' && !punya && latarDi(susunan, tema, 'semua');
  const elemen = layar ? elemenDi(layar, id) : [];
  const tampil = (el: string) => !susunan.geseran.some((g) => g.tema === tema && g.bagian === id && g.el === el && g.sembunyi);

  const daftar: Kelompok[] = [
    ...latar,
    ...(b ? [{ id: 'bagian', label: 'Bagian ini', isi: <IsiBagian b={b} data={data} bagian={bagian} {...atur} /> }] : []),
    ...(elemen.length ? [{ id: 'elemen', label: 'Isi di dalamnya', isi: (
      <ul>
        {elemen.map((el) => (
          <li key={el} className='flex items-center'>
            <button type='button' disabled={!tampil(el)} onClick={() => onPilih({ jenis: 'geser', bagian: id, el })} className={`min-h-11 min-w-0 flex-1 truncate text-left text-sm hover:underline disabled:no-underline ${tampil(el) ? '' : 'text-gray-500'}`}>{namaElemen(el)}</button>
            <IkonTombol ikon={tampil(el) ? Eye : EyeOff} label={`${tampil(el) ? 'Sembunyikan' : 'Tampilkan'} ${namaElemen(el)}`} onClick={() => onUbah((s) => ubahGeseran(s, tema, { jenis: 'geser', bagian: id, el }, { sembunyi: tampil(el) }))} />
          </li>
        ))}
      </ul>
    ) }] : []),
    ...(b && b.jenis !== 'closing' ? [{ id: 'urutan', label: 'Urutan', isi: (
      <div className='flex flex-wrap gap-2'>
        {([['Naik', ArrowUp, at - 1, at === 0], ['Turun', ArrowDown, at + 1, bagian[at + 1]?.jenis === 'closing' || at === bagian.length - 1]] as const).map(([label, Ikon, ke, mati]) => (
          <button key={label} type='button' disabled={mati} onClick={() => atur.onPindah(id, ke)} className='flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold hover:bg-white/20 disabled:opacity-35'><Ikon size={17} aria-hidden='true' /> {label}</button>
        ))}
        <button type='button' onClick={() => atur.onLepas(b)} className='flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-red-300 hover:bg-white/10'>{bagianBaru(b) ? <Trash2 size={17} aria-hidden='true' /> : <EyeOff size={17} aria-hidden='true' />} {bagianBaru(b) ? 'Hapus' : 'Sembunyikan'}</button>
      </div>
    ) }] : []),
  ];
  return (
    <>
      <KelompokAtur kelompok={daftar} aktif={kelompok} onAktif={onKelompok} isDesktop={isDesktop} />
      {punya && (
        <div className={`flex flex-wrap gap-x-5 ${isDesktop ? 'mt-6' : ''}`}>
          {id !== 'cover' && (
            <button type='button' onClick={() => onUbah((s) => ({ ...s, latar: [...s.latar.filter((l) => l.tema !== tema || l.bagian === 'cover'), { ...punya, bagian: 'semua' }] }))} className='min-h-11 text-sm font-semibold text-pink-400 hover:underline'>Pakai di semua bagian</button>
          )}
          <button type='button' onClick={() => onUbah((s) => ubahLatar(s, tema, id, null))} className='min-h-11 text-sm font-semibold text-gray-300 hover:text-white'>Kembalikan seperti asli</button>
        </div>
      )}
      {semua && <button type='button' onClick={() => onUbah((s) => ubahLatar(s, tema, 'semua', null))} className={`min-h-11 text-sm font-semibold text-gray-300 hover:text-white ${isDesktop ? 'mt-6' : ''}`}>Kembalikan semua bagian</button>}
    </>
  );
}
