'use client';

import Link from 'next/link';
import { Check, ChevronRight, Eye } from 'lucide-react';
import type { AllInvitationData } from '@/types/interface';
import { toCategory } from '@/lib/eventCategory';
import { useGuests } from '@/hooks/useData';
import type { EditorTab } from '../dashboard-ui/InvitationCustomer';

interface Props {
  data: AllInvitationData;
  isNew: boolean;
  onOpenTab: (tab: EditorTab) => void;
  onPreview: () => void;
}

/** Undangan sudah jadi sejak awal; daftar ini menunjukkan apa yang masih bisa ditambahkan */
export default function EditorOverview({ data, isNew, onOpenTab, onPreview }: Props) {
  const { data: guests } = useGuests(data.invitationId);
  const user = data.invitationDataUser;
  const events = data.invitationEvent || [];
  const gift = data.invitationGift;
  const hasParents = ['wedding', 'birthday', 'circumcision'].includes(toCategory(data.eventCategory));

  const items: { label: string; hint: string; done: boolean; tab?: EditorTab; href?: string }[] = [
    {
      label: 'Lokasi dan peta', hint: 'Supaya tamu tidak tersesat', tab: 'event',
      done: events.length > 0 && events.every((e) => e.location && e.mapsUrl),
    },
    {
      label: 'Foto', hint: 'Jadi latar dan galeri undangan', tab: 'gallery',
      done: !!user.galleryPhotos?.some(Boolean) || !!user.groomPhotoUrl || !!user.bridePhotoUrl,
    },
    ...(hasParents
      ? [{ label: 'Nama orang tua', hint: 'Tampil di bawah nama', tab: 'basic' as const, done: !!user.groomParentName }]
      : []),
    {
      label: 'Hadiah', hint: 'Alamat, rekening, atau e-wallet', tab: 'gift',
      done: !!gift?.address || !!gift?.invitationGiftBank?.length || !!gift?.invitationGiftWallet?.length,
    },
    {
      label: 'Daftar tamu', hint: 'Tiap tamu dapat link sendiri', href: `/dashboard/guests?inv=${data.invitationId}`,
      done: !!guests?.length,
    },
  ];
  const row = 'flex w-full min-h-16 items-center gap-4 px-4 py-3 text-left hover:bg-white/5';

  return (
    <div className='space-y-6'>
      <div>
        <h2 className='text-xl font-bold text-white'>{isNew ? 'Undangan Anda sudah jadi' : 'Lengkapi undangan'}</h2>
        <p className='mt-1 text-sm text-gray-300'>
          Semua di bawah ini opsional. Bagian yang kosong tidak tampil di undangan.
        </p>
      </div>
      <button
        onClick={onPreview}
        className='flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-pink-600 font-semibold text-white hover:bg-pink-500 md:hidden'
      >
        <Eye size={18} /> Lihat undangan
      </button>
      <ul className='divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10'>
        {items.map((item) => {
          const content = (
            <>
              <span
                className={`flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full border ${
                  item.done ? 'border-green-500 bg-green-500/20 text-green-300' : 'border-white/25'
                }`}
              >
                {item.done && <Check size={16} aria-label='Sudah diisi' />}
              </span>
              <span className='flex-1'>
                <span className='block font-semibold text-white'>{item.label}</span>
                <span className='block text-sm text-gray-400'>{item.hint}</span>
              </span>
              <ChevronRight size={18} className='text-gray-500' aria-hidden='true' />
            </>
          );
          return (
            <li key={item.label}>
              {item.href
                ? <Link href={item.href} className={row}>{content}</Link>
                : <button onClick={() => onOpenTab(item.tab!)} className={row}>{content}</button>}
            </li>
          );
        })}
      </ul>
      {data.invitationStatus === 'draft' && (
        <p className='text-sm text-gray-300'>
          Undangan belum bisa dibuka tamu.{' '}
          <Link href='/dashboard' className='font-semibold text-pink-300 underline underline-offset-4'>Aktifkan dari dashboard</Link>{' '}
          kalau sudah siap dibagikan.
        </p>
      )}
    </div>
  );
}
