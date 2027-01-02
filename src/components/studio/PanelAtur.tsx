'use client';

import { useId, useState, type ReactNode } from 'react';
import {
  AlignCenter, AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignHorizontalSpaceAround, AlignLeft, AlignRight, AlignStartHorizontal, AlignStartVertical,
  AlignVerticalSpaceAround, Bold, ChevronDown, ChevronsDown, ChevronsUp, ChevronUp, CopyPlus, Eye, EyeOff, FlipHorizontal2, FlipVertical2, Group, Images, Italic, Lock, LockOpen, RotateCw, Trash2, Ungroup,
} from 'lucide-react';
import { bisaDiwarnai } from '@/lib/asetHiasan';
import { BENTUK, GAYA_BLOK, idBaru, ISIAN, NAMA_ISIAN, namaBentuk, type Bentuk, type BagianKanvas, type ElBingkai, type Elemen, type ElFungsi, type ElGambar, type ElTeks, type Foto } from '@/lib/dokumen';
import { namaLapisan, warnaDesain } from '@/lib/lapisan';
import { batas, bulat, pindahLapis, putaran, ratakan, sebar, ubahBagian, ubahElemen, type Kotak, type Lapis, type Rataan } from '@/lib/studio';
import { tempatFungsi, tempatIsian } from '@/lib/periksaDesain';
import { isianTeks } from '@/kanvas/isian';
import { inputClass } from '../layout/editor-ui/fields';
import { Baris, IkonTombol, KelompokAtur, Penggeser, PilihHuruf, PilihWarna, TombolSelesai, type Kelompok } from '../layout/editor-ui/kontrol';
import PilihAnimasi from '../layout/editor-ui/PilihAnimasi';
import { putarAnimasi } from '@/kanvas/Hidup';
import { hurufTema } from '@/theme/huruf';
import { AturBagian } from './PanelBagian';
import { useStudio } from './konteks';

const tombol = 'flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-white/10 px-3 text-sm font-semibold hover:bg-white/20';
const pilihKelas = `${inputClass} min-h-11! py-2! [&>option]:bg-gray-900`;

/** Angka yang baru dipakai saat selesai diketik */
function Angka({ label, nilai, onUbah }: { label: string; nilai: number; onUbah: (n: number) => void }) {
  const [isi, setIsi] = useState<string>();
  const pakai = () => {
    const n = Number(isi?.replace(',', '.'));
    if (isi?.trim() && Number.isFinite(n)) onUbah(n);
    setIsi(undefined);
  };
  return (
    <label className='flex min-h-11 items-center gap-2 text-sm text-gray-300'>
      <span className='w-12 flex-shrink-0'>{label}</span>
      <input inputMode='decimal' value={isi ?? String(Math.round(nilai * 10) / 10)} onChange={(e) => setIsi(e.target.value)} onBlur={pakai} onKeyDown={(e) => e.key === 'Enter' && pakai()} className={`${inputClass} min-h-10! px-2! py-1! tabular-nums`} />
    </label>
  );
}
const Saklar = ({ label, nyala, onUbah }: { label: string; nyala: boolean; onUbah: (v: boolean) => void }) => (
  <label className='flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm text-gray-300'>
    {label}<input type='checkbox' checked={nyala} onChange={(e) => onUbah(e.target.checked)} className='h-5 w-5 accent-pink-600' />
  </label>
);

function AturFoto({ e }: { e: ElBingkai | ElGambar }) {
  const { ubah, atur, potong, setPotong, bukaPanel } = useStudio();
  const foto = e.foto;
  if (!foto) return <button type='button' onClick={() => bukaPanel('foto')} className={tombol}><Images size={18} aria-hidden='true' /> Pilih foto</button>;
  const ganti = (f: Partial<Foto>, kunci = '') => atur((x) => ('foto' in x && x.foto ? { foto: { ...x.foto, ...f } } : {}), kunci);
  return (
    <div className='space-y-1'>
      <div className='grid grid-cols-2 gap-2 pb-1'>
        <button type='button' aria-pressed={potong === e.id} onClick={() => setPotong(potong === e.id ? undefined : e.id)} className={`${tombol} ${potong === e.id ? 'bg-pink-500/20! text-pink-400' : ''}`}>{potong === e.id ? 'Selesai geser' : 'Geser foto'}</button>
        <button type='button' onClick={() => bukaPanel('foto')} className={tombol}>Ganti foto</button>
      </div>
      <Penggeser label='Perbesar' nilai={foto.zoom * 100} min={100} maks={500} satuan='%' onUbah={(n) => ganti({ zoom: bulat(n / 100) }, 'zoom')} />
      <Penggeser label='Fokus datar' nilai={foto.x} min={0} maks={100} onUbah={(x) => ganti({ x }, 'fokusx')} />
      <Penggeser label='Fokus tegak' nilai={foto.y} min={0} maks={100} onUbah={(y) => ganti({ y }, 'fokusy')} />
      <div className='-ml-2 flex flex-wrap items-center'>
        <IkonTombol ikon={RotateCw} label='Putar foto 90 derajat' onClick={() => ganti({ putar: ([undefined, 90, 180, 270] as const)[(((foto.putar || 0) / 90) + 1) % 4] })} />
        <IkonTombol ikon={FlipHorizontal2} label='Balik kiri kanan' aktif={!!foto.balikx} onClick={() => ganti({ balikx: !foto.balikx })} />
        <IkonTombol ikon={FlipVertical2} label='Balik atas bawah' aktif={!!foto.baliky} onClick={() => ganti({ baliky: !foto.baliky })} />
        <button type='button' onClick={() => ganti({ utuh: !foto.utuh })} className='min-h-11 px-2 text-sm font-semibold text-gray-300 hover:text-white'>{foto.utuh ? 'Penuhi bingkai' : 'Tampilkan utuh'}</button>
        <button type='button' onClick={() => atur((x) => ('foto' in x && x.foto ? { foto: { src: x.foto.src, x: 50, y: 50, zoom: 1 } } : {}))} className='min-h-11 px-2 text-sm font-semibold text-gray-300 hover:text-white'>Atur ulang</button>
      </div>
      {e.jenis === 'bingkai'
        ? <button type='button' onClick={() => atur({ foto: undefined })} className='min-h-11 text-sm font-semibold text-gray-300 hover:text-white'>Lepas foto dari bingkai</button>
        : <button type='button' onClick={() => ubah((d) => ubahElemen(d, [e.id], () => ({ jenis: 'bingkai', bentuk: 'kotak', warna: '#dfe3d6' }) as Partial<Elemen>))} className='min-h-11 text-sm font-semibold text-gray-300 hover:text-white'>Jadikan bingkai</button>}
    </div>
  );
}

function AturTeks({ e }: { e: ElTeks }) {
  const { atur, data, isi, bukaPanel } = useStudio();
  const id = useId();
  return (
    <div className='space-y-2'>
      <select aria-label='Isi tulisan' value={e.isian || ''} onChange={(ev) => atur({ isian: (ev.target.value || undefined) as ElTeks['isian'] } as Partial<Elemen>)} className={pilihKelas}>
        <option value=''>Tulisan bebas</option>
        {ISIAN.map((i) => <option key={i} value={i}>Ikut data: {NAMA_ISIAN[i]}</option>)}
      </select>
      {e.isian ? (
        <div className='text-sm text-gray-300'>
          <input aria-label='Tulisan di depannya' value={e.awalan || ''} maxLength={60} placeholder='Tulisan di depannya, kalau perlu' onChange={(ev) => atur({ awalan: ev.target.value || undefined } as Partial<Elemen>, 'awalan')} className={inputClass} />
          <p className='whitespace-pre-wrap py-1'>{isianTeks(e, { ...isi, data, editor: false }) || 'Datanya belum diisi, jadi belum tampil ke tamu.'}</p>
          <button type='button' onClick={() => bukaPanel('data', tempatIsian(e.isian!))} className='min-h-11 font-semibold text-pink-400'>Ubah datanya</button>
        </div>
      ) : <textarea id={`atur-${id}`} aria-label='Tulisan' value={e.isi} maxLength={2000} onChange={(ev) => atur({ isi: ev.target.value }, 'tulisan')} className={`${inputClass} h-24 resize-none`} />}
    </div>
  );
}

const RATAAN: [Rataan, string, typeof AlignLeft][] = [
  ['kiri', 'Rata kiri', AlignStartVertical], ['tengah', 'Rata tengah', AlignCenterVertical], ['kanan', 'Rata kanan', AlignEndVertical],
  ['atas', 'Rata atas', AlignStartHorizontal], ['sedang', 'Rata tengah tegak', AlignCenterHorizontal], ['bawah', 'Rata bawah', AlignEndHorizontal],
];
const LAPIS: [Lapis, string, typeof ChevronUp][] = [['depan', 'Paling depan', ChevronsUp], ['maju', 'Maju satu lapis', ChevronUp], ['mundur', 'Mundur satu lapis', ChevronDown], ['belakang', 'Paling belakang', ChevronsDown]];

function AturLetak({ kotak }: { kotak: (b: BagianKanvas, e: Elemen) => Kotak & { putar?: number } }) {
  const { aktif, terpilih, ubah, atur } = useStudio();
  const id = terpilih.map((e) => e.id);
  const satu = terpilih.length === 1 ? terpilih[0] : undefined;
  const geser = (hasil: Map<string, { x?: number; y?: number }>) => ubah((d) => ubahElemen(d, id, (e) => { const g = hasil.get(e.id); return { x: bulat(e.x + (g?.x || 0)), y: bulat(e.y + (g?.y || 0)) }; }));
  const semua = () => new Map(terpilih.map((e) => [e.id, batas(kotak(aktif, e))]));
  const ikutIsi = satu && (satu.jenis === 'teks' || satu.jenis === 'fungsi');
  return (
    <div className='space-y-2'>
      <div className='-ml-2 flex flex-wrap' role='group' aria-label={satu ? 'Ratakan ke bagian' : 'Ratakan satu sama lain'}>
        {RATAAN.map(([ke, nama, ikon]) => <IkonTombol key={ke} ikon={ikon} label={nama} onClick={() => geser(ratakan(semua(), ke, aktif.tinggi))} />)}
        {terpilih.length > 2 && (
          <>
            <IkonTombol ikon={AlignHorizontalSpaceAround} label='Samakan jarak datar' onClick={() => geser(sebar(semua(), 'datar'))} />
            <IkonTombol ikon={AlignVerticalSpaceAround} label='Samakan jarak tegak' onClick={() => geser(sebar(semua(), 'tegak'))} />
          </>
        )}
      </div>
      <div className='-ml-2 flex' role='group' aria-label='Urutan lapisan'>
        {LAPIS.map(([ke, nama, ikon]) => <IkonTombol key={ke} ikon={ikon} label={nama} onClick={() => ubah((d) => ubahBagian(d, aktif.id, (b) => ({ ...b, elemen: pindahLapis(b.elemen, id, ke) })))} />)}
      </div>
      {satu && (
        <div className='grid grid-cols-2 gap-x-4'>
          <Angka label='Kiri' nilai={satu.x} onUbah={(x) => atur({ x })} />
          <Angka label='Atas' nilai={satu.y} onUbah={(y) => atur({ y })} />
          <Angka label='Lebar' nilai={satu.l} onUbah={(l) => l >= 1 && atur({ l })} />
          {!ikutIsi && <Angka label='Tinggi' nilai={satu.t} onUbah={(t) => t >= 0.2 && atur({ t })} />}
          <Angka label='Putar' nilai={satu.putar || 0} onUbah={(n) => atur({ putar: putaran(n) || undefined })} />
        </div>
      )}
      <Penggeser label='Terlihat' nilai={(terpilih[0].pudar ?? 1) * 100} min={5} maks={100} satuan='%' onUbah={(n) => atur({ pudar: n === 100 ? undefined : n / 100 }, 'pudar')} />
    </div>
  );
}

const bentukBingkai = BENTUK.filter((b) => b !== 'garis');

export default function PanelAtur({ kotak, onSelesai }: { kotak: (b: BagianKanvas, e: Elemen) => Kotak & { putar?: number }; onSelesai?: () => void }) {
  const { data, dok, aktif, terpilih, tingkat, isDesktop, atur, ubah, hapus, gandakan, bukaPanel } = useStudio();
  const [tab, setTab] = useState('');
  if (!terpilih.length) {
    return (
      <div className='min-h-0 flex-1 overflow-y-auto p-5'>
        <h2 className='judul mb-3 text-2xl'>{aktif.nama}</h2>
        <AturBagian />
      </div>
    );
  }
  const satu = terpilih.length === 1 ? terpilih[0] : undefined;
  const warna = warnaDesain(dok);
  const w = (label: string, nilai: string | undefined, kolom: string, wajib?: boolean) => (
    <PilihWarna key={kolom} label={label} nilai={nilai} kosong='Tanpa' dipakai={warna} wajib={wajib} onUbah={(v) => atur({ [kolom]: v } as Partial<Elemen>, `warna-${kolom}`)} />
  );
  const jenisSama = terpilih.every((e) => e.jenis === terpilih[0].jenis);
  const e = terpilih[0];
  const kelompok: Kelompok[] = [];
  const tambah = (id: string, label: string, isi: ReactNode) => kelompok.push({ id, label, isi });

  if (satu?.jenis === 'teks') tambah('isi', 'Tulisan', <AturTeks e={satu} />);
  if (jenisSama && e.jenis === 'teks') {
    tambah('huruf', 'Huruf', (
      <>
        <PilihHuruf label='Jenis' nilai={e.huruf} tema={!!hurufTema(data.product?.productName)} onUbah={(huruf) => atur({ huruf })} />
        <Penggeser label='Ukuran' nilai={e.ukuran} min={2} maks={60} langkah={0.5} onUbah={(ukuran) => atur({ ukuran }, 'ukuran')} />
        <div className='-ml-2 flex flex-wrap'>
          {([['kiri', 'Tulisan rata kiri', AlignLeft], ['tengah', 'Tulisan di tengah', AlignCenter], ['kanan', 'Tulisan rata kanan', AlignRight]] as const).map(([rata, nama, ikon]) => <IkonTombol key={rata} ikon={ikon} label={nama} aktif={e.rata === rata} onClick={() => atur({ rata })} />)}
          <IkonTombol ikon={Bold} label='Tebal' aktif={(e.tebal || 400) >= 600} onClick={() => atur({ tebal: (e.tebal || 400) >= 600 ? undefined : 700 })} />
          <IkonTombol ikon={Italic} label='Miring' aktif={!!e.miring} onClick={() => atur({ miring: !e.miring })} />
        </div>
        <Penggeser label='Jarak baris' nilai={(e.jarak ?? 1.3) * 100} min={80} maks={300} satuan='%' onUbah={(n) => atur({ jarak: n / 100 }, 'jarak')} />
        <Penggeser label='Jarak huruf' nilai={(e.renggang ?? 0) * 100} min={-10} maks={60} onUbah={(n) => atur({ renggang: n / 100 }, 'renggang')} />
        <Saklar label='Huruf besar semua' nyala={!!e.besar} onUbah={(besar) => atur({ besar })} />
      </>
    ));
    tambah('warna', 'Warna', <>{w('Tulisan', e.warna, 'warna', true)}{w('Latar tulisan', e.latar, 'latar')}{w('Garis tepi', e.garis, 'garis')}
      {e.garis && <><Penggeser label='Tebal garis' nilai={e.tebalgaris ?? 0.5} min={0.2} maks={4} langkah={0.1} onUbah={(tebalgaris) => atur({ tebalgaris }, 'tebalgaris')} /><Saklar label='Garisnya saja' nyala={!!e.hampa} onUbah={(hampa) => atur({ hampa })} /></>}
      <Saklar label='Bayangan' nyala={!!e.bayang} onUbah={(bayang) => atur({ bayang })} /></>);
  }
  if (satu?.jenis === 'bingkai' || satu?.jenis === 'gambar') tambah('foto', 'Foto', <AturFoto e={satu} />);
  if (jenisSama && (e.jenis === 'bingkai' || e.jenis === 'bentuk')) {
    const garis = e.jenis === 'bentuk' && e.bentuk === 'garis';
    tambah('bentuk', 'Bentuk', (
      <>
        {!garis && (
          <Baris label='Bentuk'>
            <select aria-label='Bentuk' value={e.bentuk} onChange={(ev) => atur({ bentuk: ev.target.value as Bentuk })} className={pilihKelas}>{bentukBingkai.map((b) => <option key={b} value={b}>{namaBentuk(b)}</option>)}</select>
          </Baris>
        )}
        {e.bentuk === 'kotak' && <Penggeser label='Sudut' nilai={e.radius || 0} min={0} maks={50} onUbah={(radius) => atur({ radius: radius || undefined }, 'radius')} />}
        {w(e.jenis === 'bingkai' ? 'Warna dasar' : 'Warna', e.warna, 'warna', e.jenis === 'bingkai' || garis)}
        {!garis && w(e.bentuk === 'polaroid' ? 'Warna kertas' : 'Garis tepi', e.garis, 'garis')}
        {!garis && e.garis && e.bentuk !== 'polaroid' && <Penggeser label='Tebal garis' nilai={e.tebalgaris ?? 0.5} min={0.2} maks={6} langkah={0.2} onUbah={(tebalgaris) => atur({ tebalgaris }, 'tebalgaris')} />}
        {garis && <Penggeser label='Tebal' nilai={e.t} min={0.2} maks={6} langkah={0.2} onUbah={(t) => atur({ t }, 'tebal')} />}
      </>
    ));
  }
  if (jenisSama && (e.jenis === 'bingkai' || e.jenis === 'gambar')) {
    const bayang = <Saklar label='Bayangan' nyala={!!e.bayang} onUbah={(v) => atur({ bayang: v })} />;
    const mono = <Saklar label='Hitam putih' nyala={!!e.mono} onUbah={(v) => atur({ mono: v } as Partial<Elemen>)} />;
    const ada = kelompok.at(-1);
    if (ada) ada.isi = <>{ada.isi}{mono}{bayang}</>;
    else tambah('bayang', 'Foto', <>{mono}{bayang}</>);
  }
  if (jenisSama && e.jenis === 'aset') {
    tambah('warna', 'Hiasan', <>{(e.warna || bisaDiwarnai(e.aset)) && w('Warna', e.warna, 'warna')}<Saklar label='Balik kiri kanan' nyala={!!e.balik} onUbah={(balik) => atur({ balik })} /></>);
  }
  if (jenisSama && e.jenis === 'fungsi') {
    const tempat = tempatFungsi[e.fungsi];
    tambah('isi', 'Isi', (
      <>
        {tempat && satu && <button type='button' onClick={() => bukaPanel('data', tempat)} className={`${tombol} mb-2`}>Ubah datanya</button>}
        {satu && (['buka', 'tamu', 'kalender'] as ElFungsi['fungsi'][]).includes(e.fungsi) && (
          <input id='atur-label' aria-label='Tulisan tombol' value={e.isi || ''} maxLength={60} placeholder={{ buka: 'Buka undangan', tamu: 'Kepada Yth.', kalender: 'Simpan ke kalender' }[e.fungsi as 'buka']} onChange={(ev) => atur({ isi: ev.target.value || undefined }, 'label')} className={inputClass} />
        )}
        {GAYA_BLOK[e.fungsi] && terpilih.every((x) => x.jenis === 'fungsi' && x.fungsi === e.fungsi) && (
          <Baris label='Gaya'>
            <select aria-label='Gaya blok' value={e.gaya || ''} onChange={(ev) => atur({ gaya: ev.target.value || undefined } as Partial<Elemen>)} className={pilihKelas}>
              <option value=''>Biasa</option>{Object.entries(GAYA_BLOK[e.fungsi]!).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
            </select>
          </Baris>
        )}
        <PilihHuruf label='Huruf' nilai={e.huruf} tema={!!hurufTema(data.product?.productName)} onUbah={(huruf) => atur({ huruf })} />
        <div className='-ml-2 flex'>
          {([['kiri', 'Rata kiri', AlignLeft], [undefined, 'Di tengah', AlignCenter], ['kanan', 'Rata kanan', AlignRight]] as const).map(([rata, nama, ikon]) => <IkonTombol key={nama} ikon={ikon} label={nama} aktif={e.rata === rata} onClick={() => atur({ rata } as Partial<Elemen>)} />)}
        </div>
        {e.fungsi === 'galeri' && <Saklar label='Foto hitam putih' nyala={!!e.mono} onUbah={(mono) => atur({ mono } as Partial<Elemen>)} />}
        <Penggeser label='Ukuran' nilai={e.ukuran} min={2} maks={12} langkah={0.1} onUbah={(ukuran) => atur({ ukuran }, 'ukuran')} />
      </>
    ));
    tambah('warna', 'Warna', <>{w('Tulisan', e.warna, 'warna', true)}{w('Tombol', e.aksen, 'aksen', true)}{w('Kartu', e.latar, 'latar')}<Penggeser label='Sudut' nilai={e.radius ?? 12} min={0} maks={12} langkah={0.5} onUbah={(n) => atur({ radius: n >= 12 ? undefined : n }, 'radius')} /></>);
  }
  const putar = () => putarAnimasi(terpilih.map((x) => x.id));
  tambah('animasi', 'Animasi', (
    <PilihAnimasi
      a={e} tingkat={tingkat} kata={terpilih.every((x) => x.jenis === 'teks')} onPutar={putar}
      // Langsung diputar sekali, setelah kanvasnya digambar ulang
      onUbah={(a, kunci) => { atur(a as Partial<Elemen>, kunci && `animasi-${kunci}`); if (!kunci) setTimeout(putar, 60); }}
    />
  ));
  tambah('letak', 'Letak', <AturLetak kotak={kotak} />);

  const terkunci = terpilih.every((x) => x.kunci);
  const sembunyi = terpilih.every((x) => x.sembunyi);
  const grup = terpilih.length > 1 && !!e.grup && terpilih.every((x) => x.grup === e.grup);
  return (
    <div data-panel-atur className='flex min-h-0 flex-1 flex-col'>
      <div className='flex flex-shrink-0 items-center border-b border-white/10 pl-4 pr-1 lg:flex-wrap lg:py-1'>
        <h2 className='min-w-0 flex-1 truncate text-sm font-semibold lg:basis-full lg:pt-2 lg:text-base'>{satu ? namaLapisan(satu, aktif.elemen) : `${terpilih.length} elemen`}</h2>
        <div className='flex lg:-ml-3'>
          <IkonTombol ikon={CopyPlus} label='Gandakan' onClick={gandakan} />
          {terpilih.length > 1 && !grup && <IkonTombol ikon={Group} label='Satukan' onClick={() => atur({ grup: idBaru() })} />}
          {grup && <IkonTombol ikon={Ungroup} label='Pisahkan' onClick={() => atur({ grup: undefined })} />}
          <IkonTombol ikon={terkunci ? Lock : LockOpen} label={terkunci ? 'Buka kunci' : 'Kunci'} aktif={terkunci} onClick={() => atur({ kunci: !terkunci })} />
          {isDesktop && <IkonTombol ikon={sembunyi ? EyeOff : Eye} label={sembunyi ? 'Tampilkan' : 'Sembunyikan'} aktif={sembunyi} onClick={() => atur({ sembunyi: !sembunyi })} />}
          <IkonTombol ikon={Trash2} label='Hapus' merah onClick={hapus} />
          {onSelesai && <TombolSelesai onClick={onSelesai} />}
        </div>
      </div>
      <div className={isDesktop ? 'min-h-0 flex-1 overflow-y-auto p-4 pb-10' : 'px-4'}>
        {terkunci && <p className='pb-3 text-sm text-gray-400'>Elemen ini dikunci, jadi tidak ikut bergeser. Buka kuncinya untuk memindahkan.</p>}
        <KelompokAtur kelompok={kelompok} aktif={tab} onAktif={setTab} isDesktop={isDesktop} />
      </div>
    </div>
  );
}
