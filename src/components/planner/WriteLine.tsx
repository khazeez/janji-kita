'use client';

import { useId, useState } from 'react';
import { PenLine } from 'lucide-react';
import { clock, dueText } from './PlanLists';
import { parseNote, splitNotes } from '@/lib/planNote';
import { today } from '@/lib/planTemplates';
import { formatPrice } from '@/lib/price';
import type { PlanInput, PlanKind } from '@/types/plan';

/** Baris kosong untuk menulis langsung. Enter menyimpan; tanggal, jam, dan biaya terbaca dari tulisannya. */
export default function WriteLine({ kind, label, example, value, onChange, onWrite }: {
  kind: PlanKind;
  label: string;
  example: string;
  /** Tulisan yang belum disimpan dipegang halaman, supaya tidak hilang saat pindah bagian */
  value: string;
  onChange: (value: string) => void;
  onWrite: (inputs: PlanInput[]) => Promise<boolean>;
}) {
  const hintId = useId();
  const [busy, setBusy] = useState(false);
  const note = parseNote(kind, value, today());
  const read = [
    note.startTime && `jam ${clock(note.startTime)}`,
    note.dueDate && dueText(note.dueDate).toLowerCase(),
    note.amount && formatPrice(note.amount),
    note.phone && `WA ${note.phone}`,
  ].filter(Boolean);

  const write = async (lines: string[]) => {
    if (busy || !lines.length) return;
    setBusy(true);
    if (await onWrite(lines.map((line) => parseNote(kind, line, today())))) onChange('');
    setBusy(false);
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); write(splitNotes(value)); }} className='baris-tulis'>
      <div className='flex items-center'>
        <span aria-hidden='true' className='tepi-kiri text-pink-400'><PenLine size={18} /></span>
        <input
          data-tulis aria-label={label} aria-describedby={read.length ? hintId : undefined} placeholder={example} value={value} readOnly={busy}
          maxLength={200} enterKeyHint='done' autoComplete='off'
          onChange={(e) => onChange(e.target.value)}
          onPaste={(e) => {
            // Daftar dari chat: tiap baris langsung jadi satu catatan
            const lines = splitNotes(e.clipboardData.getData('text'));
            if (lines.length < 2 || value.trim()) return;
            e.preventDefault();
            write(lines.slice(0, 100));
          }}
          className='h-14 min-w-0 flex-1 bg-transparent text-base text-white placeholder-gray-400 outline-none'
        />
        {value.trim() && (
          <button disabled={busy} className='ml-2 min-h-11 flex-shrink-0 rounded-xl bg-pink-600 px-4 text-sm font-semibold hover:bg-pink-500 disabled:opacity-50'>Catat</button>
        )}
      </div>
      {read.length > 0 && <p id={hintId} className='isi-kanan -mt-1 pb-2 text-sm text-gray-300'>Terbaca: {read.join(', ')}</p>}
    </form>
  );
}
