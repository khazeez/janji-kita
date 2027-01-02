import { Check, Loader2, TriangleAlert } from 'lucide-react';
import type { useAutosave } from '@/hooks/useAutosave';

type Simpan = ReturnType<typeof useAutosave>;

export const StatusSimpan = ({ simpan }: { simpan: Simpan }) => (
  <span role='status' className='flex items-center gap-1.5 whitespace-nowrap text-sm text-gray-400'>
    {simpan.status === 'saving' && <><Loader2 size={14} className='animate-spin' /> Menyimpan…</>}
    {simpan.status === 'saved' && <><Check size={14} className='text-green-400' /> Tersimpan</>}
    {(simpan.status === 'error' || simpan.status === 'conflict') && <span className='flex items-center gap-1.5 text-red-300'><TriangleAlert size={14} /> Belum tersimpan</span>}
  </span>
);

const pilihan = 'min-h-11 font-semibold underline underline-offset-2';
/** Gagal menyimpan, disunting di tempat lain, atau ada perubahan yang tertinggal di perangkat ini */
export function MasalahSimpan({ simpan, onPulihkan, onBuang }: { simpan: Simpan; onPulihkan?: () => void; onBuang?: () => void }) {
  return (
    <>
      {onPulihkan && (
        <p role='alert' className='flex flex-shrink-0 flex-wrap items-center gap-x-5 border-b border-white/10 bg-amber-400/15 px-4 py-1 text-sm text-amber-300'>
          <span className='min-w-52 flex-1'>Ada perubahan terakhir di perangkat ini yang belum sempat tersimpan.</span>
          <button onClick={onPulihkan} className={pilihan}>Pulihkan</button>
          <button onClick={onBuang} className={pilihan}>Buang</button>
        </p>
      )}
      {simpan.status === 'conflict' && (
        <p role='alert' className='flex flex-shrink-0 flex-wrap items-center gap-x-5 border-b border-white/10 bg-red-500/10 px-4 py-1 text-sm text-red-300'>
          <span className='min-w-52 flex-1'>{simpan.message} Mau pakai yang mana?</span>
          <button onClick={simpan.overwrite} className={pilihan}>Yang di layar ini</button>
          <button onClick={() => window.location.reload()} className={pilihan}>Yang terbaru</button>
        </p>
      )}
      {simpan.status === 'error' && (
        <p role='alert' className='flex flex-shrink-0 items-center gap-3 border-b border-white/10 bg-red-500/10 px-4 py-1 text-sm text-red-300'>
          <span className='flex-1'>{simpan.message}</span>
          <button onClick={simpan.retry} className={pilihan}>Coba lagi</button>
        </p>
      )}
    </>
  );
}
