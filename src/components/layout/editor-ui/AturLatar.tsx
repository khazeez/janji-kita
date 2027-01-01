'use client';

import { useState } from 'react';
import { AlignCenter, AlignLeft, AlignRight, Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { fotoSendiri } from '@/lib/foto';
import { alamatLatar, LATAR } from '@/lib/latar';
import { latarDi, ubahLatar } from '@/lib/kanvasSusun';
import type { Latar, Rata, Susunan } from '@/lib/susunan';
import { Baris, IkonTombol, Penggeser, PilihHuruf, PilihWarna, type Kelompok } from './kontrol';
import { discardPhoto, uploadPhoto } from './ImageUploadField';

export const PILIH_RATA = [['kiri', AlignLeft, 'Rata kiri'], ['tengah', AlignCenter, 'Rata tengah'], ['kanan', AlignRight, 'Rata kanan']] as const;

/** Latar, warna, dan huruf untuk satu bagian (`id`), atau `semua` untuk seluruh undangan */
export function useAturLatar({ id, susunan, tema, invitationId, onUbah }: {
  id: string; susunan: Susunan; tema: string; invitationId: string; onUbah: (ubah: (s: Susunan) => Susunan, kunci?: string) => void;
}): Kelompok[] {
  const [mengunggah, setMengunggah] = useState(false);
  const l: Partial<Latar> = latarDi(susunan, tema, id) || {};
  const ubah = (isi: Partial<Latar>, kunci?: string) => onUbah((s) => ubahLatar(s, tema, id, isi), kunci && `latar-${id}-${kunci}`);
  const gambar = (g?: string) => {
    if (fotoSendiri(l.gambar)) discardPhoto(l.gambar);
    // Foto dan pemandangan diberi lapisan warna supaya tulisannya tetap terbaca; motif cukup di atas warnanya
    const penuh = g && !LATAR[g]?.ubin;
    ubah({ gambar: g, tutup: penuh ? l.tutup || 0.45 : undefined, warna: g ? l.warna || (penuh ? '#1a1a1a' : '#f6efe2') : l.warna });
  };
  const unggah = async (file: File) => {
    setMengunggah(true);
    try {
      gambar(await uploadPhoto(file, `invitations/${invitationId}/latar`, 'latar'));
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Foto gagal diunggah. Coba lagi ya.');
    } finally {
      setMengunggah(false);
    }
  };
  const kotak = (aktif: boolean) => `relative block h-14 w-full overflow-hidden rounded-xl ${aktif ? 'outline-2 outline-offset-2 outline-pink-500' : 'hover:outline-2 hover:outline-white/40'}`;

  return [
    { id: 'latar', label: 'Latar', isi: (
      <>
        <PilihWarna label='Warna' tema={false} nilai={l.warna} onUbah={(warna) => ubah({ warna, ...(!warna && { warna2: undefined }) }, 'warna')} />
        {l.warna && !l.gambar && <PilihWarna label='Gradasi ke' tema={false} kosong='Tidak' nilai={l.warna2} onUbah={(warna2) => ubah({ warna2 }, 'warna2')} />}
        {l.gambar && <Penggeser label='Pekat warna' nilai={(l.tutup || 0) * 100} min={0} maks={95} satuan='%' onUbah={(n) => ubah({ tutup: n / 100 }, 'tutup')} />}
        <ul className='mt-2 grid grid-cols-4 gap-2.5'>
          <li>
            <label className={`${kotak(fotoSendiri(l.gambar))} flex cursor-pointer items-center justify-center bg-white/10 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-pink-500`} title='Pakai foto sendiri'>
              {fotoSendiri(l.gambar) && <img src={l.gambar} alt='' className='absolute inset-0 h-full w-full object-cover opacity-50' />}
              <span className='relative'>{mengunggah ? <Loader2 size={20} className='animate-spin' /> : <Upload size={20} aria-hidden='true' />}</span>
              <span className='sr-only'>{mengunggah ? 'Mengunggah' : 'Pakai foto sendiri'}</span>
              <input type='file' accept='image/*' className='sr-only' disabled={mengunggah} onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) unggah(file);
              }} />
            </label>
          </li>
          {Object.entries(LATAR).map(([n, { nama, ubin }]) => (
            <li key={n}>
              <button type='button' onClick={() => gambar(l.gambar === n ? undefined : n)} aria-pressed={l.gambar === n} aria-label={`Latar ${nama}`} title={nama} className={kotak(l.gambar === n)}
                style={{ background: `url(${alamatLatar(n)}) 50% / ${ubin ? '110px' : 'cover'}, #cdb48c` }} />
            </li>
          ))}
        </ul>
        {l.gambar && <button type='button' onClick={() => gambar(undefined)} className='mt-1 min-h-11 text-sm font-semibold text-gray-300 hover:text-white'>Tanpa gambar</button>}
      </>
    ) },
    { id: 'warna', label: 'Warna isi', isi: (
      <>
        <PilihWarna label='Judul' nilai={l.judul} onUbah={(judul) => ubah({ judul }, 'judul')} />
        <PilihWarna label='Tulisan' nilai={l.tulisan} onUbah={(tulisan) => ubah({ tulisan }, 'tulisan')} />
        <PilihWarna label='Tombol' nilai={l.tombol} onUbah={(tombol) => ubah({ tombol }, 'tombol')} />
        <PilihWarna label='Kotak isi' nilai={l.kartu} onUbah={(kartu) => ubah({ kartu }, 'kartu')} />
      </>
    ) },
    { id: 'huruf', label: 'Huruf dan jarak', isi: (
      <div className='space-y-2'>
        <PilihHuruf label='Judul' nilai={l.hurufjudul} onUbah={(hurufjudul) => ubah({ hurufjudul })} />
        <PilihHuruf label='Isi' nilai={l.hurufisi} onUbah={(hurufisi) => ubah({ hurufisi })} />
        <Baris label='Rata'>{PILIH_RATA.map(([r, ikon, nama]) => <IkonTombol key={r} ikon={ikon} label={nama} aktif={l.rata === r} onClick={() => ubah({ rata: l.rata === r ? undefined : (r as Rata) })} />)}</Baris>
        {id !== 'cover' && <Penggeser label='Jarak' nilai={l.jarak ?? 13} min={0} maks={60} onUbah={(jarak) => ubah({ jarak }, 'jarak')} />}
      </div>
    ) },
  ];
}
