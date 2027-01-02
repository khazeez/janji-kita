'use client';

import { useMemo } from 'react';
import ThemeCover from '@/components/catalogue/ThemeCover';
import { MiniBagian } from '@/components/studio/Mini';
import { bacaDokumen } from '@/lib/dokumen';
import { isianTeks } from '@/kanvas/isian';
import { namaDesain } from '@/lib/desain';
import { TULISAN_AWAL } from '@/lib/periksaDesain';
import { getInvitationView } from '@/lib/invitation';
import { isKanvas } from '@/lib/kanvas';
import BingkaiHuruf from '@/theme/huruf';
import type { AllInvitationData } from '@/types/interface';

/** Sampul desain, 7:10. Desain kanvas digambar dari bagian pertamanya; tema memakai sampulnya. */
export default function Sampul({ data, lebar }: { data: AllInvitationData; lebar: number }) {
  const mentah = data.invitationDocument?.draft;
  const kanvas = !!mentah || isKanvas(data.product?.productName);
  const bagian = useMemo(() => { const d = kanvas ? bacaDokumen(mentah) : undefined; return d && (d.bagian.find((b) => !b.sembunyi) || d.bagian[0]); }, [kanvas, mentah]);
  const kosong = useMemo(() => kanvas && !bacaDokumen(mentah)?.bagian.some((b) => b.latar.gambar || b.elemen.some((e) => e.jenis !== 'teks' || !['', TULISAN_AWAL].includes(isianTeks(e, { data, view: getInvitationView(data), editor: true }).trim()))), [kanvas, mentah, data]);
  const isi = useMemo(() => ({ data, view: getInvitationView(data), guestName: '', editor: true }), [data]);
  if (kanvas && kosong) return (
    <span className='flex h-full w-full flex-col items-center justify-center gap-1 rounded-[inherit] border border-(--garis) bg-(--teduh) p-2 text-center'>
      <span className={`judul line-clamp-3 break-words leading-tight ${lebar < 120 ? 'text-xs' : 'text-xl'}`}>{namaDesain(data)}</span>
      {lebar >= 120 && <span className='text-sm text-gray-400'>Belum diisi</span>}
    </span>
  );
  if (!bagian) return <ThemeCover name={data.product?.productName || ''} src={data.product?.coverImage} sizes={`${lebar}px`} />;
  return <span className='block h-full w-full rounded-[inherit] border border-(--garis)' style={{ background: bagian.latar.warna }}><BingkaiHuruf nama={data.product?.productName}><MiniBagian bagian={bagian} isi={isi} lebar={lebar} tinggi={(lebar * 10) / 7} /></BingkaiHuruf></span>;
}
