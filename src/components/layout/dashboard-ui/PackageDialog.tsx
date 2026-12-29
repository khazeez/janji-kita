'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import { useGuests } from '@/hooks/useData';
import { invitationTitle } from '@/lib/invitation';
import { activeTier, PACKAGE_LIST, packageFeatures, PACKAGES, themePackage, tierRank, type Package, type Tier } from '@/lib/packages';
import { formatPrice } from '@/lib/price';
import type { AllInvitationData } from '@/types/interface';

/** Memilih kelas sebelum membayar, atau naik kelas untuk undangan yang sudah aktif */
export default function PackageDialog({ invitation, isPaying, onPay, onClose }: {
  invitation: AllInvitationData;
  isPaying: boolean;
  onPay: (tier: Tier, amount: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { data: guests } = useGuests(invitation.invitationId);
  const guestCount = guests?.filter((g) => !g.isWalkIn).length || 0;
  const theme = themePackage(invitation.product?.tier);
  const current = activeTier(invitation);
  const paid = current ? PACKAGES[current].price : 0;

  const blocked = (p: Package) => {
    if (current && tierRank(p.tier) <= tierRank(current)) return p.tier === current ? 'Kelasmu sekarang' : 'Di bawah kelasmu';
    if (tierRank(p.tier) < tierRank(theme.tier)) return `Tema ${invitation.product?.productName} ada di kelas ${theme.name}`;
    if (p.maxGuests && guestCount > p.maxGuests) return `Tamumu sudah ${guestCount} orang`;
    return '';
  };
  const [picked, setPicked] = useState<Tier | null>(null);
  const chosen = PACKAGE_LIST.find((p) => p.tier === picked && !blocked(p)) || PACKAGE_LIST.find((p) => !blocked(p))!;

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog
      ref={dialog} aria-labelledby='judul-kelas' onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      className='m-auto max-h-[calc(100dvh-1.5rem)] w-[min(34rem,calc(100vw-1.5rem))] overflow-y-auto border-2 border-(--tinta) bg-(--lembar) p-0 text-white backdrop:bg-black/60'
    >
      <form
        onSubmit={(e) => { e.preventDefault(); onPay(chosen.tier, chosen.price - paid); }}
        className='p-5 sm:p-7'
      >
        <div className='flex items-start justify-between gap-3'>
          <h2 id='judul-kelas' className='judul text-3xl leading-tight'>{current ? 'Mau naik ke kelas mana?' : 'Mau kelas yang mana?'}</h2>
          <button type='button' onClick={() => dialog.current?.close()} aria-label='Tutup' className='-mr-2 -mt-1 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl hover:bg-gray-700'><X size={20} /></button>
        </div>
        <p className='mt-1 text-sm text-gray-300'>
          Untuk {invitationTitle(invitation)}.{current ? ' Cukup bayar selisihnya.' : ''}
        </p>

        <div role='radiogroup' aria-labelledby='judul-kelas' className='mt-5 space-y-3'>
          {PACKAGE_LIST.map((p) => {
            const reason = blocked(p);
            const selected = p.tier === chosen.tier;
            return (
              <label key={p.tier} className={`flex gap-3 rounded-xl border-2 p-4 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-pink-500 ${selected ? 'border-pink-500' : 'border-gray-600'} ${reason ? 'border-dashed' : 'cursor-pointer hover:border-pink-500'}`}>
                <input type='radio' name='kelas' value={p.tier} checked={selected} disabled={!!reason} onChange={() => setPicked(p.tier)} className='mt-1.5 h-5 w-5 flex-shrink-0 accent-pink-600' />
                <span className='min-w-0 flex-1'>
                  <span className='flex flex-wrap items-baseline justify-between gap-x-3'>
                    <span className='judul text-2xl leading-tight'>{p.name}</span>
                    {(!current || !reason) && <span className='font-semibold tabular-nums'>{current ? '+' : ''}{formatPrice(p.price - (reason ? 0 : paid))}</span>}
                  </span>
                  {reason && <span className='block text-sm font-medium text-yellow-300'>{reason}</span>}
                  <span className='mt-1 block text-sm leading-relaxed text-gray-300'>{packageFeatures(p).join(' · ')}</span>
                </span>
              </label>
            );
          })}
        </div>

        <button disabled={isPaying} className='mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-pink-600 font-semibold hover:bg-pink-500 disabled:opacity-50'>
          {isPaying && <Loader2 size={18} className='animate-spin' aria-hidden='true' />} {isPaying ? 'Membuka…' : `Bayar ${formatPrice(chosen.price - paid)}`}
        </button>
        <p className='mt-2 text-center text-xs text-gray-300'>Bayar lewat QRIS, sekali saja. Biaya admin pembayaran ditambahkan di halaman berikutnya.</p>
      </form>
    </dialog>
  );
}
