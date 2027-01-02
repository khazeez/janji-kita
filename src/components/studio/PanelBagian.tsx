'use client';

import { useState } from 'react';
import { ArrowDown, ArrowUp, CopyPlus, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { idBaru, MAKS_BAGIAN, salin, TINGGI_LAYAR, type BagianKanvas } from '@/lib/dokumen';
import { LATAR } from '@/lib/latar';
import { ubahBagian } from '@/lib/studio';
import { templatBaru } from '@/lib/templat';
import { warnaDesain } from '@/lib/lapisan';
import type { CaraBuka } from '@/lib/animasi';
import { munculBergantian } from '@/lib/studio';
import { putarAnimasi } from '@/kanvas/Hidup';
import { DaftarAnimasi } from '../layout/editor-ui/PilihAnimasi';
import { IkonTombol, Penggeser, PilihWarna } from '../layout/editor-ui/kontrol';
import { inputClass } from '../layout/editor-ui/fields';
import { MiniBagian } from './Mini';
import { useStudio } from './konteks';

/** Pengaturan bagian aktif, tampil saat tidak ada elemen terpilih */
export function AturBagian() {
  const { aktif, dok, tingkat, ubah, bukaPanel } = useStudio();
  const ganti = (f: Partial<BagianKanvas>, kunci = '') => ubah((d) => ubahBagian(d, aktif.id, (b) => ({ ...b, ...f })), kunci);
  return (
    <div className='space-y-3'>
      <PilihWarna label='Warna latar' nilai={aktif.latar.warna} wajib dipakai={warnaDesain(dok)} onUbah={(warna) => ganti({ latar: { ...aktif.latar, warna: warna! } }, 'latar')} />
      <button type='button' onClick={() => bukaPanel('latar')} className='min-h-11 text-sm font-semibold text-pink-400'>{aktif.latar.gambar ? `Latar: ${LATAR[aktif.latar.gambar]?.nama || 'foto kamu'}` : 'Pakai gambar sebagai latar'}</button>
      <Penggeser label='Tinggi' nilai={aktif.tinggi} min={20} maks={Math.max(500, aktif.tinggi)} onUbah={(tinggi) => ganti({ tinggi }, 'tinggi')} />
      <button type='button' onClick={() => ganti({ tinggi: TINGGI_LAYAR })} className='min-h-11 text-sm font-semibold text-gray-300 hover:text-white'>Setinggi satu layar HP</button>
      <label className='flex min-h-11 cursor-pointer items-center justify-between gap-3 text-sm text-gray-300'>
        Jadikan pembuka undangan
        <input type='checkbox' checked={!!aktif.pembuka} className='h-5 w-5 accent-pink-600'
          onChange={(e) => ubah((d) => ({ ...d, bagian: d.bagian.map((b) => ({ ...b, pembuka: b.id === aktif.id ? e.target.checked || undefined : e.target.checked ? undefined : b.pembuka })) }))} />
      </label>
      <p className='text-sm text-gray-400'>Pembuka tampil sendirian, lalu tamu menekan tombol untuk masuk ke bagian lainnya.</p>
      {aktif.pembuka && (
        <div>
          <DaftarAnimasi label='Cara terbuka' kelompok='buka' nilai={aktif.buka || 'naik'} tingkat={tingkat} onUbah={(id) => ganti({ buka: id === 'naik' ? undefined : (id as CaraBuka) })} />
          <p className='mt-1 text-sm text-gray-400'>{aktif.buka === 'tirai' ? 'Kain tirainya memakai warna latar. ' : ''}Tekan Coba di atas untuk melihatnya terbuka.</p>
        </div>
      )}
      {aktif.elemen.length > 0 && (
        <div>
          <button type='button' onClick={() => { ubah((d) => ubahBagian(d, aktif.id, munculBergantian)); setTimeout(() => putarAnimasi(aktif.elemen.map((e) => e.id)), 60); }} className='block min-h-11 text-sm font-semibold text-pink-400'>Munculkan semua bergantian</button>
          {aktif.elemen.some((e) => e.masuk || e.gerak) && <button type='button' onClick={() => putarAnimasi(aktif.elemen.map((e) => e.id))} className='block min-h-11 text-sm font-semibold text-gray-300 hover:text-white'>Putar animasi bagian ini</button>}
        </div>
      )}
    </div>
  );
}

const bagianBaru = (b: BagianKanvas): BagianKanvas => ({ ...b, id: idBaru(), pembuka: undefined, sembunyi: undefined, elemen: salin(b.elemen) });

export default function PanelBagian() {
  const { dok, aktif, isi, ubah, pilih, lihatBagian } = useStudio();
  const [namai, setNamai] = useState<string>();
  const [pustaka, setPustaka] = useState(false);
  const penuh = dok.bagian.length >= MAKS_BAGIAN;

  const sisipkan = (b: BagianKanvas) => {
    if (penuh) return void toast.info(`Paling banyak ${MAKS_BAGIAN} bagian.`);
    ubah((d) => { const i = d.bagian.findIndex((x) => x.id === aktif.id); return { ...d, bagian: [...d.bagian.slice(0, i + 1), b, ...d.bagian.slice(i + 1)] }; });
    pilih([], b.id);
    lihatBagian(b.id);
  };
  const pindah = (id: string, ke: number) => ubah((d) => {
    const b = d.bagian.find((x) => x.id === id)!;
    const sisa = d.bagian.filter((x) => x.id !== id);
    return { ...d, bagian: [...sisa.slice(0, ke), b, ...sisa.slice(ke)] };
  });

  if (pustaka) {
    return (
      <div className='space-y-6'>
        <button onClick={() => setPustaka(false)} className='min-h-11 text-sm font-semibold text-pink-400'>Kembali ke daftar bagian</button>
        <div className='grid grid-cols-2 items-start gap-4'>
          <button onClick={() => { sisipkan({ id: idBaru(), nama: `Bagian ${dok.bagian.length + 1}`, tinggi: TINGGI_LAYAR, latar: { warna: aktif.latar.warna }, elemen: [] }); setPustaka(false); }} className='block text-left'>
            <span className='flex h-40 items-center justify-center rounded-lg border border-dashed border-white/30'><Plus size={24} aria-hidden='true' /></span>
            <span className='block pt-2 text-sm font-semibold'>Kosong</span>
          </button>
          {['Kertas Pagi', 'Taman Sore'].flatMap((nama) => templatBaru(nama).bagian.map((b) => (
            // Gambarnya di luar tombol, karena di dalamnya bisa ada tombol undangan
            <div key={b.id} className='relative'>
              <span className='block h-40 overflow-hidden rounded-lg'><MiniBagian bagian={b} isi={isi} lebar={140} tinggi={160} /></span>
              <button onClick={() => { sisipkan(bagianBaru(b)); setPustaka(false); }} className='block w-full pt-2 text-left after:absolute after:inset-0 after:rounded-lg'>
                <span className='block text-sm font-semibold'>{b.nama}</span>
                <span className='block text-sm text-gray-400'>{nama}</span>
              </button>
            </div>
          )))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <button onClick={() => setPustaka(true)} disabled={penuh} className='mb-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white/10 text-sm font-semibold hover:bg-white/20 disabled:opacity-40'><Plus size={18} aria-hidden='true' /> Tambah bagian</button>
      <ol className='space-y-3'>
        {dok.bagian.map((b, i) => {
          const kini = b.id === aktif.id;
          return (
            <li
              key={b.id} draggable={namai !== b.id} className={`rounded-xl ${kini ? 'bg-pink-500/15' : ''}`}
              onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('application/x-janjikita-bagian', b.id); }}
              onDragOver={(e) => e.dataTransfer.types.includes('application/x-janjikita-bagian') && e.preventDefault()}
              onDrop={(e) => { const id = e.dataTransfer.getData('application/x-janjikita-bagian'); if (id && id !== b.id) { e.preventDefault(); pindah(id, i); } }}
            >
              <div className='relative flex items-center gap-3 p-2'>
                <span className={`flex-shrink-0 overflow-hidden rounded ${b.sembunyi ? 'opacity-40' : ''}`}><MiniBagian bagian={b} isi={isi} lebar={56} tinggi={64} /></span>
                <button onClick={() => { pilih([], b.id); lihatBagian(b.id); }} aria-pressed={kini} className='flex min-h-16 min-w-0 flex-1 items-center text-left after:absolute after:inset-0 after:rounded-xl'>
                  <span className='min-w-0'>
                    <span className='block truncate text-sm font-semibold'>{b.nama}</span>
                    {(b.pembuka || b.sembunyi) && <span className='block text-sm text-gray-400'>{b.sembunyi ? 'Disembunyikan' : 'Pembuka'}</span>}
                  </span>
                </button>
              </div>
              {kini && (
                <div className='px-2 pb-2'>
                  {namai === b.id && (
                    <input autoFocus aria-label='Nama bagian' defaultValue={b.nama} maxLength={60} className={inputClass} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); }}
                      onBlur={(e) => { const nama = e.target.value.trim(); if (nama && nama !== b.nama) ubah((d) => ubahBagian(d, b.id, (x) => ({ ...x, nama }))); setNamai(undefined); }} />
                  )}
                  <div className='flex flex-wrap'>
                    <IkonTombol ikon={ArrowUp} label='Naikkan' mati={!i} onClick={() => { pindah(b.id, i - 1); lihatBagian(b.id); }} />
                    <IkonTombol ikon={ArrowDown} label='Turunkan' mati={i === dok.bagian.length - 1} onClick={() => { pindah(b.id, i + 1); lihatBagian(b.id); }} />
                    <IkonTombol ikon={Pencil} label='Ganti nama' onClick={() => setNamai(b.id)} />
                    <IkonTombol ikon={CopyPlus} label='Gandakan bagian' onClick={() => sisipkan(bagianBaru({ ...b, nama: `${b.nama} (salinan)`.slice(0, 60) }))} />
                    <IkonTombol ikon={b.sembunyi ? EyeOff : Eye} label={b.sembunyi ? 'Tampilkan bagian' : 'Sembunyikan bagian'} aktif={!!b.sembunyi} onClick={() => ubah((d) => ubahBagian(d, b.id, (x) => ({ ...x, sembunyi: !x.sembunyi || undefined })))} />
                    <IkonTombol ikon={Trash2} label='Hapus bagian' merah mati={dok.bagian.length === 1} onClick={() => {
                      ubah((d) => ({ ...d, bagian: d.bagian.filter((x) => x.id !== b.id) }));
                      pilih([], (dok.bagian[i + 1] || dok.bagian[i - 1]).id);
                      toast(`${b.nama} dihapus. Tekan Urungkan untuk mengembalikan.`);
                    }} />
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
