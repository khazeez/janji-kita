'use client';

// Panel kiri: semua yang bisa ditambahkan ke desain
import { useMemo, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp, Eye, EyeOff, GripVertical, ImageUp, Loader2, Lock, LockOpen, Pencil, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { KELOMPOK_ASET, tingkatAset } from '@/lib/asetHiasan';
import { FUNGSI, ISIAN, NAMA_FUNGSI, NAMA_ISIAN, type Bentuk, type ElBentuk, type ElBingkai, type Elemen, type ElFungsi, type ElTeks, type Fungsi } from '@/lib/dokumen';
import { kontras } from '@/lib/kontras';
import { LATAR } from '@/lib/latar';
import { namaLapisan, warnaDesain } from '@/lib/lapisan';
import { TULISAN_AWAL } from '@/lib/periksaDesain';
import { showError } from '@/lib/requestJson';
import { pindahLapis, ubahBagian, ubahElemen } from '@/lib/studio';
import { NAMA_TINGKAT, terbuka, TINGKAT, type Tingkat } from '@/lib/tingkat';
import { hapusPustaka, unggahPustaka } from '@/lib/unggahPustaka';
import { ubahPustaka, usePustaka, type FotoPustaka } from '@/hooks/useData';
import { nilaiIsian } from '@/kanvas/isian';
import { KELUARGA } from '@/theme/kit/hurufTempelan';
import type { NamaAset } from '@/lib/susunan';
import { inputClass } from '../layout/editor-ui/fields';
import { Penggeser, PilihWarna } from '../layout/editor-ui/kontrol';
import { MiniElemen } from './Mini';
import { SERET_ELEMEN, SERET_FOTO, useStudio, type ElemenBaru } from './konteks';
import { beriTahuTerkunci } from './terkunci';

const Judul = ({ children }: { children: ReactNode }) => <h3 className='mb-2 font-semibold'>{children}</h3>;
const kotakPilih = 'block w-full rounded-lg p-2 hover:bg-white/10';
const seretElemen = (e: ElemenBaru) => ({
  draggable: true, onDragStart: (ev: React.DragEvent) => { ev.dataTransfer.effectAllowed = 'copy'; ev.dataTransfer.setData(SERET_ELEMEN, JSON.stringify(e)); },
});
const Cari = ({ nilai, onUbah, label }: { nilai: string; onUbah: (v: string) => void; label: string }) => (
  <div className='relative'>
    <Search size={17} aria-hidden='true' className='absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400' />
    <input type='search' aria-label={label} placeholder={label} value={nilai} onChange={(e) => onUbah(e.target.value)} className={`${inputClass} pl-10!`} />
  </div>
);
const cocok = (nama: string, cari: string) => nama.toLowerCase().includes(cari.trim().toLowerCase());

export function PanelTeks() {
  const { tambah, aktif, data, isi } = useStudio();
  const warna = kontras(aktif.latar.warna) === '#ffffff' ? '#ffffff' : '#33382f';
  const teks = (o: Partial<ElTeks>): ElemenBaru => ({ jenis: 'teks', isi: TULISAN_AWAL, huruf: 'klasik', ukuran: 8, rata: 'tengah', warna, l: 80, t: 11, ...o });
  const gaya: [string, Partial<ElTeks>][] = [
    ['Judul', { ukuran: 9 }], ['Nama sambung', { huruf: 'sambung', ukuran: 13 }], ['Subjudul', { huruf: 'anggun', ukuran: 6.5 }], ['Isi tulisan', { huruf: 'tegas', ukuran: 3.9, jarak: 1.6 }],
    ['Huruf kapital', { huruf: 'tegas', ukuran: 3.4, renggang: 0.25, besar: true }], ['Tulisan tangan', { huruf: 'tangan', ukuran: 8 }],
  ];
  return (
    <div className='space-y-7'>
      <div>
        {gaya.map(([nama, o]) => (
          <button key={nama} {...seretElemen(teks(o))} onClick={() => tambah(teks(o))} className='flex min-h-14 w-full items-center rounded-lg px-2 text-left hover:bg-white/10'
            style={{ fontFamily: KELUARGA[o.huruf || 'klasik'], fontSize: Math.min(30, Math.max(15, (o.ukuran || 8) * 2.6)), letterSpacing: o.renggang && `${o.renggang}em`, textTransform: o.besar ? 'uppercase' : undefined }}>{nama}</button>
        ))}
      </div>
      <section>
        <Judul>Dari data acara</Judul>
        <p className='mb-2 text-sm text-gray-400'>Isinya ikut berubah kalau datanya kamu ubah.</p>
        {ISIAN.map((i) => {
          const nilai = nilaiIsian(i, { data, view: isi.view });
          const baru = teks({ isian: i, isi: NAMA_ISIAN[i], ukuran: i === 'nama' ? 9 : i.startsWith('nama') ? 11 : i.startsWith('lengkap') ? 7 : 3.9, huruf: i === 'nama1' || i === 'nama2' ? 'sambung' : i === 'nama' || i.startsWith('lengkap') ? 'klasik' : 'tegas' });
          return (
            <button key={i} {...seretElemen(baru)} onClick={() => tambah(baru)} className='flex min-h-12 w-full items-center justify-between gap-4 rounded-lg px-2 text-left text-sm hover:bg-white/10'>
              <span className='flex-shrink-0'>{NAMA_ISIAN[i]}</span><span className='min-w-0 truncate text-gray-400'>{nilai || 'belum diisi'}</span>
            </button>
          );
        })}
      </section>
    </div>
  );
}

const BINGKAI: [string, Bentuk, number, number, Partial<ElBingkai>?][] = [
  ['Kotak', 'kotak', 50, 60], ['Sudut tumpul', 'kotak', 50, 60, { radius: 6 }], ['Lingkaran', 'bulat', 50, 50], ['Oval', 'bulat', 44, 60], ['Lengkung', 'lengkung', 46, 62], ['Polaroid', 'polaroid', 46, 54],
  ['Hati', 'hati', 50, 48], ['Organik', 'gumpal', 52, 50], ['Bunga', 'bunga', 52, 52], ['Segi enam', 'segienam', 54, 48], ['Ketupat', 'ketupat', 52, 56], ['Bintang', 'bintang', 56, 56], ['Panorama', 'kotak', 90, 50], ['Segitiga', 'segitiga', 54, 48],
];
const Kisi = ({ isi, kolom = 3 }: { isi: [string, Elemen][]; kolom?: 3 | 4 }) => {
  const s = useStudio();
  return (
    <ul className={`grid gap-2 ${kolom === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}>
      {isi.map(([nama, e]) => (
        <li key={nama}>
          <button {...seretElemen(e)} onClick={() => s.tambah(e)} className={kotakPilih} title={nama}>
            <MiniElemen e={e} isi={s.isi} />
            <span className='block pt-2 text-center text-xs'>{nama}</span>
          </button>
        </li>
      ))}
    </ul>
  );
};
export function PanelBingkai() {
  return (
    <div className='space-y-4'>
      <p className='text-sm text-gray-400'>Tambahkan bingkai, lalu pilih foto untuk mengisinya. Foto terpotong mengikuti bentuknya.</p>
      <Kisi isi={BINGKAI.map(([nama, bentuk, l, t, lain]) => [nama, { id: `c-${nama.replace(/ /g, '')}`, jenis: 'bingkai', bentuk, x: 0, y: 0, l, t, warna: '#c9d1bd', ...lain }])} />
    </div>
  );
}

const BENTUKAN: [string, Bentuk, number, number, Partial<ElBentuk>?][] = [
  ['Kotak', 'kotak', 40, 30], ['Tumpul', 'kotak', 40, 30, { radius: 5 }], ['Lingkaran', 'bulat', 36, 36], ['Oval', 'bulat', 44, 28], ['Garis', 'garis', 50, 0.5], ['Kotak garis', 'kotak', 40, 30, { warna: undefined, garis: '#8a6a2f' }],
  ['Cincin', 'bulat', 36, 36, { warna: undefined, garis: '#8a6a2f' }], ['Lengkung', 'lengkung', 40, 54], ['Segitiga', 'segitiga', 36, 32], ['Segi enam', 'segienam', 40, 35], ['Ketupat', 'ketupat', 36, 36], ['Bintang', 'bintang', 36, 36], ['Hati', 'hati', 36, 34], ['Organik', 'gumpal', 40, 38], ['Bunga', 'bunga', 38, 38],
];
export function PanelHiasan() {
  const { tambah, tingkat } = useStudio();
  const [kelompok, setKelompok] = useState('Bentuk');
  const [cari, setCari] = useState('');
  const [hanya, setHanya] = useState<Tingkat | ''>('');
  const daftar = useMemo(() => {
    const dari = cari.trim() ? KELOMPOK_ASET.flatMap((k) => k.isi) : KELOMPOK_ASET.find((k) => k.nama === kelompok)?.isi || [];
    return dari.filter(([n, nama]) => cocok(nama, cari) && (!hanya || tingkatAset(n) === hanya));
  }, [cari, hanya, kelompok]);
  const bentuk = kelompok === 'Bentuk' && !cari.trim();
  const pakai = (n: NamaAset): ElemenBaru => ({ jenis: 'aset', aset: n, l: 36, t: 36 });
  /** Kotaknya mengikuti bentuk gambar, jadi garis pilihannya pas */
  const tambahAset = (n: NamaAset, img: HTMLImageElement | null) => {
    const r = img?.naturalWidth ? img.naturalHeight / img.naturalWidth : 1;
    const [l, t] = r > 1 ? [Math.round(3600 / r) / 100, 36] : [36, Math.round(3600 * r) / 100];
    tambah({ ...pakai(n), l, t } as ElemenBaru);
  };
  return (
    <div className='space-y-4'>
      <Cari nilai={cari} onUbah={setCari} label='Cari hiasan' />
      {!cari.trim() && (
        <div role='group' aria-label='Jenis hiasan' className='scrollbar-hide -mx-4 flex gap-x-4 overflow-x-auto px-4 lg:-mx-5 lg:px-5'>
          {['Bentuk', ...KELOMPOK_ASET.map((k) => k.nama)].map((nama) => (
            <button key={nama} onClick={() => setKelompok(nama)} aria-pressed={kelompok === nama} className={`min-h-11 flex-shrink-0 whitespace-nowrap border-b-2 text-sm font-semibold ${kelompok === nama ? 'border-pink-500' : 'border-transparent text-gray-400 hover:text-white'}`}>{nama}</button>
          ))}
        </div>
      )}
      {bentuk ? <Kisi isi={BENTUKAN.map(([nama, b, l, t, lain]) => [nama, { id: `b-${nama.replace(/ /g, '')}`, jenis: 'bentuk', bentuk: b, x: 0, y: 0, l, t, warna: '#b9c3aa', ...lain }])} /> : (
        <>
          <select aria-label='Paket hiasan' value={hanya} onChange={(e) => setHanya(e.target.value as Tingkat | '')} className={`${inputClass} min-h-11! py-2! [&>option]:bg-gray-900`}>
            <option value=''>Semua tingkat</option>{TINGKAT.map((t) => <option key={t} value={t}>{NAMA_TINGKAT[t]}</option>)}
          </select>
          {!daftar.length && <p className='py-6 text-sm text-gray-400'>Tidak ada hiasan yang cocok.</p>}
          <ul className='grid grid-cols-3 gap-2'>
            {daftar.map(([n, nama]) => {
              const t = tingkatAset(n);
              const buka = terbuka(t, tingkat);
              return (
                <li key={n}>
                  <button {...(buka ? seretElemen(pakai(n)) : {})} onClick={(e) => (buka ? tambahAset(n, e.currentTarget.querySelector('img')) : beriTahuTerkunci(nama, t))} title={nama}
                    aria-label={buka ? `Tambah ${nama}` : `${nama}, terkunci, ${NAMA_TINGKAT[t]}`} className='relative block w-full rounded-lg p-2 hover:bg-white/10'>
                    <span className='flex aspect-square items-center justify-center'><img src={`/images/aset/${n}.webp`} alt='' loading='lazy' draggable={false} className={`max-h-full max-w-full object-contain ${buka ? '' : 'opacity-45'}`} /></span>
                    {!buka && <span className='flex items-center justify-center gap-1 pt-1 text-xs text-gray-400'><Lock size={12} aria-hidden='true' /> {NAMA_TINGKAT[t]}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}

const TENTANG: Partial<Record<Fungsi, string>> = {
  buka: 'Tamu menekannya untuk masuk', tamu: 'Nama sesuai link tiap tamu', hitung: 'Menuju tanggal acara', acara: 'Dengan tombol peta', bulan: 'Sebulan, hari acaranya ditandai', kalender: 'Ke Google Calendar', galeri: 'Foto dari Data acara', cerita: 'Cerita dari Data acara', hadiah: 'Rekening dan alamat', rsvp: 'Jawaban masuk ke daftar tamu',
};
const TINGGI_BLOK: Record<Fungsi, number> = { buka: 12, tamu: 14, hitung: 16, acara: 60, bulan: 70, kalender: 12, galeri: 110, cerita: 60, hadiah: 50, rsvp: 12 };
export function PanelBlok() {
  const { tambah, aktif } = useStudio();
  const gelap = kontras(aktif.latar.warna) === '#ffffff';
  const blok = (fungsi: Fungsi): ElemenBaru => ({ jenis: 'fungsi', fungsi, huruf: 'tegas', ukuran: 3.9, warna: gelap ? '#ffffff' : '#33382f', aksen: gelap ? '#e4b24a' : '#5f6f52', l: 80, t: TINGGI_BLOK[fungsi] } satisfies Omit<ElFungsi, 'id' | 'x' | 'y'>);
  return (
    <div>
      <p className='mb-3 text-sm text-gray-400'>Blok ini benar-benar berfungsi di undangan tamu.</p>
      {FUNGSI.map((f) => (
        <button key={f} {...seretElemen(blok(f))} onClick={() => tambah(blok(f))} className='block min-h-14 w-full rounded-lg px-2 py-2 text-left hover:bg-white/10'>
          <span className='block text-sm font-semibold'>{NAMA_FUNGSI[f]}</span><span className='block text-sm text-gray-400'>{TENTANG[f]}</span>
        </button>
      ))}
    </div>
  );
}

const ukuranBerkas = (n: number) => (n > 1e6 ? `${(n / 1e6).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1000))} KB`);
/** Foto milik akun ini */
export function Pustaka({ onPilih, seret }: { onPilih?: (f: FotoPustaka) => void; seret?: boolean }) {
  const { data: foto, error, isLoading, mutate } = usePustaka();
  const [cari, setCari] = useState('');
  const [sisa, setSisa] = useState(0);
  const [lihat, setLihat] = useState<string>();
  const input = useRef<HTMLInputElement>(null);
  const unggah = async (berkas: File[]) => {
    setSisa(berkas.length);
    let gagal = 0;
    for (const f of berkas) {
      try {
        const baru = await unggahPustaka(f);
        ubahPustaka((lama) => [baru, ...lama]);
        if (berkas.length === 1) onPilih?.(baru);
      } catch (e) {
        gagal += 1;
        if (berkas.length === 1) showError(e instanceof TypeError ? new Error('Koneksi terputus. Foto belum terunggah.') : e);
      }
      setSisa((n) => n - 1);
    }
    if (gagal && berkas.length > 1) toast.error(`${gagal} foto gagal diunggah. Coba lagi.`);
  };
  const hapus = async (f: FotoPustaka) => {
    try {
      await hapusPustaka(f.id);
      ubahPustaka((lama) => lama.filter((x) => x.id !== f.id));
      setLihat(undefined);
      toast.success('Foto dihapus');
    } catch (e) { showError(e); }
  };
  const tampil = (foto || []).filter((f) => cocok(f.nama, cari));
  const dilihat = foto?.find((f) => f.id === lihat);
  return (
    <div className='space-y-4'>
      <button onClick={() => input.current?.click()} disabled={sisa > 0} className='flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-pink-600 text-sm font-semibold text-white hover:bg-pink-500 disabled:opacity-60'>
        {sisa ? <><Loader2 size={18} className='animate-spin' aria-hidden='true' /> Mengunggah, sisa {sisa}</> : <><ImageUp size={18} aria-hidden='true' /> Unggah foto</>}
      </button>
      <input ref={input} type='file' accept='image/*' multiple aria-label='Unggah foto' className='hidden' onChange={(e) => {
        const berkas = [...(e.target.files || [])].filter((f) => f.type.startsWith('image/'));
        e.target.value = '';
        if (berkas.length) unggah(berkas);
      }} />
      {(foto?.length || 0) > 8 && <Cari nilai={cari} onUbah={setCari} label='Cari nama foto' />}
      {isLoading && <p className='text-sm text-gray-400'>Memuat foto…</p>}
      {error && <p className='text-sm text-red-300'>Foto gagal dimuat. <button onClick={() => mutate()} className='min-h-11 font-semibold underline'>Coba lagi</button></p>}
      {foto && !foto.length && <p className='py-4 text-sm text-gray-400'>Belum ada foto. Foto yang kamu unggah tersimpan di sini dan bisa dipakai lagi di desain lain.</p>}
      {!!foto?.length && !tampil.length && <p className='py-4 text-sm text-gray-400'>Tidak ada foto bernama itu.</p>}
      <ul className='grid grid-cols-3 gap-2'>
        {tampil.map((f) => (
          <li key={f.id} className='relative aspect-square'>
            <button
              onClick={() => (onPilih ? onPilih(f) : setLihat(f.id))} aria-label={`${onPilih ? 'Pakai' : 'Lihat'} ${f.nama}`} draggable={seret}
              onDragStart={(e) => { e.dataTransfer.effectAllowed = 'copy'; e.dataTransfer.setData(SERET_FOTO, JSON.stringify({ src: f.src, lebar: f.lebar, tinggi: f.tinggi })); }}
              className='h-full w-full overflow-hidden rounded-lg hover:opacity-85'
            ><img src={f.src} alt='' loading='lazy' decoding='async' draggable={false} className='h-full w-full object-cover' /></button>
            {onPilih && <button onClick={() => setLihat(lihat === f.id ? undefined : f.id)} aria-label={`Keterangan ${f.nama}`} aria-expanded={lihat === f.id} className='absolute bottom-0 right-0 flex h-9 w-9 items-center justify-center rounded-tl-lg bg-black/70 text-lg leading-none text-white'>⋯</button>}
          </li>
        ))}
      </ul>
      {dilihat && (
        <div className='sticky bottom-0 flex items-center gap-3 rounded-xl bg-gray-800 p-3 text-sm'>
          <span className='min-w-0 flex-1'><span className='block truncate font-semibold'>{dilihat.nama}</span><span className='text-gray-400'>{dilihat.lebar} × {dilihat.tinggi}, {ukuranBerkas(dilihat.ukuran)}</span></span>
          <button onClick={() => hapus(dilihat)} className='flex min-h-11 items-center gap-2 font-semibold text-red-300'><Trash2 size={17} aria-hidden='true' /> Hapus</button>
        </div>
      )}
    </div>
  );
}
export function PanelFoto() {
  const { pakaiFoto, terpilih } = useStudio();
  const wadah = terpilih.length === 1 && (terpilih[0].jenis === 'bingkai' || terpilih[0].jenis === 'gambar');
  return (
    <div className='space-y-4'>
      <p className='text-sm text-gray-400'>{wadah ? 'Pilih foto untuk mengisi bingkai yang sedang dipilih.' : 'Ketuk foto untuk menambahkannya, atau pilih bingkai dulu untuk mengisinya.'}</p>
      <Pustaka seret onPilih={pakaiFoto} />
    </div>
  );
}

export function PanelLatar() {
  const { aktif, dok, ubah, tingkat } = useStudio();
  const [foto, setFoto] = useState(false);
  const l = aktif.latar;
  const ganti = (f: Partial<typeof l>, kunci = '') => ubah((d) => ubahBagian(d, aktif.id, (b) => ({ ...b, latar: { ...b.latar, ...f } })), kunci);
  const warna = warnaDesain(dok);
  return (
    <div className='space-y-6'>
      <p className='text-sm text-gray-400'>Latar untuk bagian {aktif.nama}.</p>
      <div>
        <PilihWarna label='Warna' nilai={l.warna} wajib dipakai={warna} onUbah={(v) => ganti({ warna: v! }, 'latar')} />
        <PilihWarna label='Warna kedua' nilai={l.warna2} kosong='Tanpa gradasi' dipakai={warna} onUbah={(warna2) => ganti({ warna2 }, 'latar2')} />
        {l.gambar && <Penggeser label='Lapisan warna' nilai={(l.tutup || 0) * 100} min={0} maks={95} satuan='%' onUbah={(n) => ganti({ tutup: n ? n / 100 : undefined }, 'tutup')} />}
        {l.gambar && <button onClick={() => ganti({ gambar: undefined, tutup: undefined })} className='min-h-11 text-sm font-semibold text-gray-300 hover:text-white'>Lepas gambar latar</button>}
      </div>
      <section>
        <Judul>Gambar dan tekstur</Judul>
        <ul className='grid grid-cols-3 gap-3'>
          {Object.entries(LATAR).map(([n, { nama, src }]) => {
            const t = tingkatAset(`latar:${n}`);
            const buka = terbuka(t, tingkat);
            return (
              <li key={n}>
                <button aria-pressed={l.gambar === n} aria-label={buka ? nama : `${nama}, terkunci, ${NAMA_TINGKAT[t]}`} onClick={() => (buka ? ganti({ gambar: n }) : beriTahuTerkunci(nama, t))} className='block w-full text-left'>
                  <span className={`block aspect-square overflow-hidden rounded-lg ${l.gambar === n ? 'outline-2 outline-offset-2 outline-pink-500' : ''}`}><img src={src} alt='' loading='lazy' className={`h-full w-full object-cover ${buka ? '' : 'opacity-45'}`} /></span>
                  <span className='flex items-center gap-1 pt-1 text-xs'>{!buka && <Lock size={12} aria-hidden='true' />}<span className='truncate'>{buka ? nama : NAMA_TINGKAT[t]}</span></span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      <section>
        <Judul>Foto sendiri</Judul>
        {foto ? <Pustaka onPilih={(f) => ganti({ gambar: f.src })} /> : <button onClick={() => setFoto(true)} className='min-h-11 text-sm font-semibold text-pink-400'>Pilih dari fotomu</button>}
      </section>
      {dok.bagian.length > 1 && <button onClick={() => { ubah((d) => ({ ...d, bagian: d.bagian.map((b) => (b.kunci ? b : { ...b, latar: l })) })); toast.success('Dipakai di semua bagian'); }} className='min-h-11 text-sm font-semibold text-pink-400'>Pakai latar ini di semua bagian</button>}
    </div>
  );
}

export function PanelLapisan() {
  const { aktif, terpilih, pilih, ubah, lihatBagian } = useStudio();
  const [cari, setCari] = useState('');
  const [namai, setNamai] = useState<string>();
  const SERET = 'application/x-janjikita-lapisan';
  const atur = (id: string, f: Partial<Elemen>) => ubah((d) => ubahElemen(d, [id], () => f));
  const urut = [...aktif.elemen].reverse();
  const tampil = urut.filter((e) => cocok(namaLapisan(e, aktif.elemen), cari));
  const kecil = 'flex h-11 w-9 flex-shrink-0 items-center justify-center rounded-lg text-gray-400 hover:text-white disabled:opacity-30';
  if (!aktif.elemen.length) return <p className='text-sm text-gray-400'>{aktif.nama} belum berisi elemen. Tambahkan tulisan, bingkai, atau hiasan dari menu di samping.</p>;
  return (
    <div className='space-y-3'>
      <p className='text-sm text-gray-400'>Isi {aktif.nama}. Yang paling atas tampil paling depan.</p>
      {aktif.elemen.length > 8 && <Cari nilai={cari} onUbah={setCari} label='Cari lapisan' />}
      <ol>
        {tampil.map((e) => {
          const kini = terpilih.some((t) => t.id === e.id);
          const nama = namaLapisan(e, aktif.elemen);
          return (
            <li
              key={e.id} draggable={!cari && namai !== e.id} className={`rounded-lg ${kini ? 'bg-pink-500/15' : 'hover:bg-white/5'}`}
              onDragStart={(ev) => { ev.dataTransfer.effectAllowed = 'move'; ev.dataTransfer.setData(SERET, e.id); }}
              onDragOver={(ev) => ev.dataTransfer.types.includes(SERET) && ev.preventDefault()}
              onDrop={(ev) => {
                const id = ev.dataTransfer.getData(SERET);
                if (!id || id === e.id) return;
                ev.preventDefault();
                ubah((d) => ubahBagian(d, aktif.id, (b) => {
                  const dibawa = b.elemen.find((x) => x.id === id);
                  const [dari, ke] = [b.elemen.findIndex((x) => x.id === id), b.elemen.findIndex((x) => x.id === e.id)];
                  if (!dibawa || ke < 0) return b;
                  const sisa = b.elemen.filter((x) => x.id !== id);
                  const i = sisa.findIndex((x) => x.id === e.id) + (dari < ke ? 1 : 0);
                  return { ...b, elemen: [...sisa.slice(0, i), dibawa, ...sisa.slice(i)] };
                }));
              }}
            >
              <div className='flex items-center'>
                <GripVertical size={16} aria-hidden='true' className='hidden flex-shrink-0 cursor-grab text-gray-500 lg:block' />
                {namai === e.id ? (
                  <input autoFocus aria-label='Nama lapisan' defaultValue={nama} maxLength={60} className={`${inputClass} min-h-11! flex-1 py-1!`} onKeyDown={(ev) => { if (ev.key === 'Enter') ev.currentTarget.blur(); }}
                    onBlur={(ev) => { const baru = ev.target.value.trim(); if (baru !== nama) atur(e.id, { nama: baru || undefined }); setNamai(undefined); }} />
                ) : (
                  <button aria-pressed={kini} onClick={(ev) => { const sekarang = terpilih.map((t) => t.id); pilih(ev.shiftKey || ev.ctrlKey || ev.metaKey ? (kini ? sekarang.filter((i) => i !== e.id) : [...sekarang, e.id]) : [e.id]); lihatBagian(aktif.id); }}
                    className={`min-h-12 min-w-0 flex-1 truncate px-2 text-left text-sm ${e.sembunyi ? 'text-gray-500' : ''}`}>{nama}</button>
                )}
                <button className={kecil} aria-label={`${e.sembunyi ? 'Tampilkan' : 'Sembunyikan'} ${nama}`} aria-pressed={!!e.sembunyi} onClick={() => atur(e.id, { sembunyi: !e.sembunyi })}>{e.sembunyi ? <EyeOff size={16} /> : <Eye size={16} />}</button>
                <button className={kecil} aria-label={`${e.kunci ? 'Buka kunci' : 'Kunci'} ${nama}`} aria-pressed={!!e.kunci} onClick={() => atur(e.id, { kunci: !e.kunci })}>{e.kunci ? <Lock size={16} /> : <LockOpen size={16} />}</button>
              </div>
              {kini && terpilih.length === 1 && namai !== e.id && (
                <div className='flex items-center pb-1 pl-1'>
                  <button className={kecil} aria-label='Maju satu lapis' disabled={e === urut[0]} onClick={() => ubah((d) => ubahBagian(d, aktif.id, (b) => ({ ...b, elemen: pindahLapis(b.elemen, [e.id], 'maju') })))}><ChevronUp size={18} /></button>
                  <button className={kecil} aria-label='Mundur satu lapis' disabled={e === urut.at(-1)} onClick={() => ubah((d) => ubahBagian(d, aktif.id, (b) => ({ ...b, elemen: pindahLapis(b.elemen, [e.id], 'mundur') })))}><ChevronDown size={18} /></button>
                  <button className={kecil} aria-label='Ganti nama lapisan' onClick={() => setNamai(e.id)}><Pencil size={16} /></button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {!tampil.length && <p className='text-sm text-gray-400'>Tidak ada lapisan bernama itu.</p>}
    </div>
  );
}
