'use client';

import { useState } from 'react';
import { Monitor, Smartphone, X } from 'lucide-react';
import ThemePreview from './ThemePreview';
import { temaUntuk } from '@/theme/registry';
import type { AllInvitationData } from '@/types/interface';

/** Undangan yang bisa dipakai seperti oleh tamu */
export default function Coba({ data, isDesktop, onClose }: { data: AllInvitationData; isDesktop: boolean; onClose: () => void }) {
  const [besar, setBesar] = useState(false);
  const Tema = temaUntuk(data);
  return (
    <div role='dialog' aria-modal='true' aria-label='Coba undangan' className='absolute inset-0 z-50 flex flex-col bg-gray-950'>
      <div className='flex items-center gap-2 border-b border-white/10 bg-gray-900 px-3 py-2'>
        <p className='min-w-0 flex-1 pl-1 text-sm text-gray-300'>Begini tampilannya untuk tamu. Coba buka dan gulir.</p>
        {isDesktop && (
          <div role='group' aria-label='Ukuran layar' className='flex'>
            {([[false, 'HP', Smartphone], [true, 'Laptop', Monitor]] as const).map(([nilai, nama, Ikon]) => (
              <button key={nama} onClick={() => setBesar(nilai)} aria-pressed={besar === nilai} className={`flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-semibold ${besar === nilai ? 'bg-pink-500/15 text-pink-400' : 'text-gray-400 hover:text-white'}`}>
                <Ikon size={18} aria-hidden='true' /> {nama}
              </button>
            ))}
          </div>
        )}
        <button onClick={onClose} autoFocus className='flex min-h-11 items-center gap-2 rounded-xl bg-white/10 px-4 text-sm font-semibold hover:bg-white/20'>
          <X size={18} aria-hidden='true' /> Kembali edit
        </button>
      </div>
      <div className='min-h-0 flex-1'>
        {besar ? (
          // transform: elemen `fixed` di undangan ikut kotak ini, bukan seluruh layar
          <div data-frame data-layar className='relative h-full w-full overflow-hidden bg-black' style={{ transform: 'translateZ(0)', '--screen': '100%', '--layar': '100%' } as React.CSSProperties}>
            <Tema data={data} isEditorMode startOpen={false} />
          </div>
        ) : <ThemePreview data={data} startOpen={false} fill={!isDesktop} />}
      </div>
    </div>
  );
}
