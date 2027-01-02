'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { useAutosave } from '@/hooks/useAutosave';
import { invitationState } from '@/lib/invitationState';
import { requestJson, showError } from '@/lib/requestJson';
import type { AllInvitationData } from '@/types/interface';

/** `punyaSalinan`: tamu melihat salinan terbit. Undangan lama tidak punya, jadi perubahannya langsung tampil. */
export interface KeadaanTerbit { punyaSalinan: boolean; berubah: boolean }

/** Draf: Terbitkan. Sudah terbit: Perbarui, hanya kalau tamu masih melihat versi lama. */
export default function TombolTerbit({ data, awal, simpan, onTerbitkan }: {
  data: AllInvitationData; awal: KeadaanTerbit; simpan: ReturnType<typeof useAutosave>; onTerbitkan: () => void;
}) {
  const [diperbarui, setDiperbarui] = useState<number>();
  const [proses, setProses] = useState(false);
  const keadaan = invitationState(data);
  const utama = 'flex min-h-11 flex-shrink-0 items-center justify-center gap-2 rounded-xl bg-pink-600 px-3.5 text-sm font-semibold text-white hover:bg-pink-500 disabled:opacity-50 md:px-5';
  if (keadaan === 'draft') return <button onClick={onTerbitkan} className={utama}>Aktifkan</button>;
  if (keadaan === 'expired') return <Link href='/dashboard/published' className={utama}>Perpanjang</Link>;
  if (!awal.punyaSalinan) return null;
  const berubah = simpan.status !== 'saved' || (diperbarui === undefined ? awal.berubah || simpan.simpanan > 0 : simpan.simpanan > diperbarui);
  const perbarui = async () => {
    const sampai = simpan.simpanan;
    setProses(true);
    try {
      await requestJson(`/api/invitation/${data.invitationId}/publish`, 'PUT');
      setDiperbarui(sampai);
      toast.success('Tamu sekarang melihat versi terbaru');
    } catch (e) {
      showError(e instanceof TypeError ? new Error('Koneksi terputus. Tamu masih melihat versi sebelumnya.') : e);
    } finally {
      setProses(false);
    }
  };
  return (
    <button onClick={perbarui} disabled={!berubah || proses || simpan.status !== 'saved'} title={berubah ? 'Tamu masih melihat versi sebelumnya' : 'Tamu sudah melihat versi terbaru'} className={utama}>
      {proses && <Loader2 size={16} className='animate-spin' aria-hidden='true' />} {berubah ? 'Perbarui' : 'Sudah terbaru'}
    </button>
  );
}
