'use client';

import Link from 'next/link';
import { ChevronRight, Copy, ExternalLink, Users } from 'lucide-react';
import { toast } from 'sonner';
import { useGuests } from '@/hooks/useData';
import type { AllInvitationData } from '@/types/interface';
import EditorCollaborators from './EditorCollaborators';
import EditorSlug from './EditorSlug';

const button = 'flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl border border-white/20 px-4 text-sm font-semibold hover:border-white/50';

/** Khusus pemilik: link, tamu, dan siapa yang boleh ikut mengedit */
export default function EditorShare({ data, onSlugSaved, onTerbit }: { data: AllInvitationData; onSlugSaved: (slug: string) => void; onTerbit: () => void }) {
  const { data: guests } = useGuests(data.invitationId);
  const isActive = data.invitationStatus === 'published';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/${data.invitationUrl}`);
      toast.success('Link undangan disalin');
    } catch {
      toast.error('Link gagal disalin');
    }
  };

  return (
    <div className='space-y-10'>
      <section className='space-y-4'>
        {isActive ? (
          <div className='flex gap-2'>
            <button onClick={copy} className={button}><Copy size={16} aria-hidden='true' /> Salin link</button>
            <a href={`/${data.invitationUrl}`} target='_blank' rel='noopener noreferrer' className={button}><ExternalLink size={16} aria-hidden='true' /> Buka</a>
          </div>
        ) : data.invitationStatus === 'draft' && (
          <div className='space-y-3 rounded-2xl border border-white/15 p-4'>
            <p className='text-sm text-gray-300'>Undangan ini masih draf, jadi belum bisa dibuka tamu. Aktifkan kalau sudah siap dibagikan.</p>
            <button onClick={onTerbit} className='flex min-h-12 w-full items-center justify-center rounded-xl bg-pink-600 px-4 font-semibold text-white hover:bg-pink-500'>Aktifkan</button>
          </div>
        )}
        <EditorSlug invitationId={data.invitationId} slug={data.invitationUrl} isActive={isActive} onSaved={onSlugSaved} />
      </section>
      <Link href={`/dashboard/guests?inv=${data.invitationId}`} className='flex min-h-16 items-center gap-4 rounded-2xl border border-white/10 px-4 py-3 hover:bg-white/5'>
        <Users size={20} className='text-gray-400' aria-hidden='true' />
        <span className='flex-1'>
          <span className='block font-semibold'>Daftar tamu</span>
          <span className='block text-sm text-gray-400'>{guests?.length ? `${guests.length} tamu` : 'Tiap tamu dapat link sendiri'}</span>
        </span>
        <ChevronRight size={18} className='text-gray-500' aria-hidden='true' />
      </Link>
      <EditorCollaborators invitationId={data.invitationId} />
    </div>
  );
}
