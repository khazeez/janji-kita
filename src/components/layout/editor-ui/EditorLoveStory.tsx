'use client';

import { Plus, Trash2 } from 'lucide-react';
import type { LoveMoment } from '@/types/interface';
import { TextField } from './fields';

const MAX_MOMENTS = 8;

/** Cerita singkat yang tampil di undangan. Bagiannya hilang sendiri kalau kosong. */
export default function EditorLoveStory({ moments, onChange }: { moments: LoveMoment[]; onChange: (moments: LoveMoment[]) => void }) {
  const update = (index: number, patch: Partial<LoveMoment>) => onChange(moments.map((m, i) => (i === index ? { ...m, ...patch } : m)));
  return (
    <div className='space-y-6'>
      <p className='text-sm text-gray-300'>Dua atau tiga momen sudah cukup. Kalau kosong, bagian ini tidak tampil di undangan.</p>
      {moments.map((moment, i) => (
        <section key={moment.id || i} className='space-y-4 rounded-2xl border border-white/10 p-4'>
          <div className='flex items-center justify-between'>
            <h3 className='font-semibold text-white'>Momen {i + 1}</h3>
            <button
              onClick={() => onChange(moments.filter((_, index) => index !== i))} aria-label={`Hapus momen ${i + 1}`}
              className='flex h-11 w-11 items-center justify-center rounded-xl text-gray-400 hover:bg-white/5 hover:text-red-300'
            >
              <Trash2 size={18} />
            </button>
          </div>
          <TextField label='Judul' placeholder='Pertama bertemu' maxLength={60} value={moment.title} onChange={(title) => update(i, { title })} />
          <TextField label='Kapan' placeholder='Juni 2021' maxLength={40} value={moment.date} onChange={(date) => update(i, { date })} />
          <TextField label='Ceritanya' multiline placeholder='Dikenalkan teman, lalu ngobrol sampai lupa waktu.' maxLength={300} value={moment.description} onChange={(description) => update(i, { description })} />
        </section>
      ))}
      {moments.length < MAX_MOMENTS && (
        <button
          onClick={() => onChange([...moments, { id: crypto.randomUUID(), title: '', date: '', description: '' }])}
          className='flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 text-sm font-semibold text-gray-300 hover:border-pink-500 hover:text-white'
        >
          <Plus size={18} aria-hidden='true' /> Tambah momen
        </button>
      )}
    </div>
  );
}
