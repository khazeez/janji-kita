'use client';

import { useMemo, type ComponentProps } from 'react';
import Link from 'next/link';
import { Loader2 } from 'lucide-react';
import { appFont } from '@/lib/appFont';
import { invitationTitle } from '@/lib/invitation';
import { useTemplat } from '@/lib/templat/muat';
import Studio from './Studio';

/** Undangan yang dibuat sebelum ada kanvas belum punya desain kanvas: susunannya diambil dulu dari templatenya. */
export default function BukaStudio(props: ComponentProps<typeof Studio>) {
  const { data } = props;
  const sudah = !!data.invitationDocument?.draft;
  const { dokumen, gagal, cobaLagi } = useTemplat(data.product?.productName, data.eventCategory, invitationTitle(data), sudah);
  const siap = useMemo(() => (dokumen ? { ...data, invitationDocument: { ...data.invitationDocument, draft: dokumen } } : null), [data, dokumen]);
  if (sudah) return <Studio {...props} />;
  if (siap) return <Studio {...props} data={siap} belumAda />;
  return (
    <div className={`${appFont} flex min-h-dvh flex-col items-center justify-center gap-4 bg-gray-900 px-6 text-center text-white`}>
      {gagal ? (
        <>
          <p className='text-lg font-semibold' role='alert'>Kanvasnya gagal dimuat</p>
          <p className='max-w-sm text-gray-300'>Undanganmu tetap aman. Periksa koneksi, lalu coba lagi.</p>
          <button onClick={cobaLagi} className='min-h-11 rounded-xl bg-pink-600 px-6 font-semibold hover:bg-pink-500'>Coba lagi</button>
          <Link href='/dashboard' className='flex min-h-11 items-center font-semibold text-gray-300 hover:text-white'>Kembali ke dashboard</Link>
        </>
      ) : <p role='status' className='flex items-center gap-3 text-gray-300'><Loader2 size={20} className='animate-spin' aria-hidden='true' /> Menyiapkan kanvas…</p>}
    </div>
  );
}
