'use client';

import { useEffect, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import type { PlanInput, PlanItem, PlanKind } from '@/types/plan';

const field =
  'h-11 w-full min-w-0 rounded-none border-0 border-b-2 border-gray-500 bg-transparent px-0 text-base text-white placeholder-gray-400 outline-none focus:border-pink-500';

type FormKind = Exclude<PlanKind, 'LIMIT'>;

const TEXT: Record<FormKind, { title: string; note: string; noteExample: string; date: string }> = {
  TASK: { title: 'Tugas', note: 'Siapa yang mengurus?', noteExample: 'Kakak', date: 'Paling lambat' },
  VENDOR: { title: 'Nama vendor', note: 'Catatan', noteExample: 'Ramah, bisa tes rasa', date: '' },
  BUDGET: { title: 'Untuk apa', note: 'Vendor', noteExample: 'Nama toko atau orangnya', date: 'Lunasi sebelum' },
  RUNDOWN: { title: 'Kegiatan', note: 'Siapa yang bertugas?', noteExample: 'Om Hadi', date: 'Tanggal' },
};

const digits = (text: string) => text.replace(/\D/g, '').slice(0, 12);
const grouped = (text: string) => (text ? Number(text).toLocaleString('id-ID') : '');

export function Money({ label, value, onChange, autoFocus }: { label: string; value: string; onChange: (value: string) => void; autoFocus?: boolean }) {
  return (
    <label className='block text-sm text-gray-300'>
      <span>{label}</span>
      <span className='relative block'>
        <span className='absolute left-0 top-1/2 -translate-y-1/2 text-base text-gray-400'>Rp</span>
        <input autoFocus={autoFocus} inputMode='numeric' placeholder='0' value={grouped(value)} onChange={(e) => onChange(digits(e.target.value))} className={`${field} pl-8`} />
      </span>
    </label>
  );
}

/** Mengubah catatan langsung di barisnya. Tersimpan sendiri begitu pindah ke tempat lain. */
export default function PlanForm({ kind, item, onSave, onDelete, onClose }: {
  kind: FormKind;
  item: PlanItem;
  /** Mengembalikan true kalau berhasil disimpan */
  onSave: (input: PlanInput) => Promise<boolean>;
  onDelete: () => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    title: item.title, note: item.note || '', dueDate: item.dueDate || '', phone: item.phone || '',
    startTime: item.startTime?.slice(0, 5) || '', amount: item.amount ? String(item.amount) : '', paid: item.paid ? String(item.paid) : '',
  });
  const saved = useRef(JSON.stringify(form));
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  const text = TEXT[kind];
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    formRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, []);

  const save = async () => {
    const now = JSON.stringify(form);
    if (now === saved.current || !form.title.trim()) return true;
    const before = saved.current;
    saved.current = now;
    const input: PlanInput = { title: form.title, note: form.note };
    if (kind !== 'VENDOR') input.dueDate = form.dueDate || null;
    if (kind === 'VENDOR') Object.assign(input, { phone: form.phone, amount: Number(form.amount) });
    if (kind === 'RUNDOWN') input.startTime = form.startTime || null;
    if (kind === 'BUDGET') Object.assign(input, { amount: Number(form.amount), paid: Number(form.paid) });
    const ok = await onSave(input);
    if (!ok) saved.current = before;
    return ok;
  };

  return (
    <form
      ref={formRef}
      onSubmit={async (e) => { e.preventDefault(); if (await save()) onClose(); }}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) save(); }}
      className='isi-kanan grid scroll-mb-4 scroll-mt-20 gap-x-6 gap-y-3 py-3 sm:grid-cols-2'
    >
      <label className='block text-sm text-gray-300 sm:col-span-2'>
        <span>{text.title}</span>
        <input autoFocus required maxLength={160} value={form.title} onChange={(e) => set('title')(e.target.value)} className={`${field} font-medium`} />
      </label>
      {kind === 'BUDGET' && (
        <>
          <Money label='Perkiraan biaya' value={form.amount} onChange={set('amount')} />
          <div>
            <Money label='Sudah dibayar' value={form.paid} onChange={set('paid')} />
            {Number(form.amount) > Number(form.paid) && (
              <button type='button' onClick={() => set('paid')(form.amount)} className='min-h-11 text-sm font-medium text-pink-400 underline underline-offset-4'>Sudah lunas</button>
            )}
          </div>
        </>
      )}
      {kind === 'VENDOR' && (
        <>
          <Money label='Harga penawaran' value={form.amount} onChange={set('amount')} />
          <label className='block text-sm text-gray-300'>
            <span>Nomor WhatsApp</span>
            <input type='tel' maxLength={30} placeholder='0812…' value={form.phone} onChange={(e) => set('phone')(e.target.value)} className={field} />
          </label>
        </>
      )}
      {kind === 'RUNDOWN' && (
        <label className='block text-sm text-gray-300'>
          <span>Jam (WIB)</span>
          <input type='time' value={form.startTime} onChange={(e) => set('startTime')(e.target.value)} className={field} />
        </label>
      )}
      {kind !== 'VENDOR' && (
        <label className='block text-sm text-gray-300'>
          <span>{text.date}</span>
          <input type='date' value={form.dueDate} onChange={(e) => set('dueDate')(e.target.value)} className={field} />
        </label>
      )}
      <label className={`block text-sm text-gray-300 ${kind === 'TASK' ? '' : 'sm:col-span-2'}`}>
        <span>{text.note}</span>
        <input maxLength={120} placeholder={text.noteExample} value={form.note} onChange={(e) => set('note')(e.target.value)} className={field} />
      </label>
      <div className='flex items-center justify-between pt-1 sm:col-span-2'>
        <button className='min-h-11 rounded-xl bg-pink-600 px-5 text-sm font-semibold hover:bg-pink-500'>Selesai</button>
        <button type='button' onClick={onDelete} className='flex min-h-11 items-center gap-2 px-3 text-sm font-medium text-red-400 underline-offset-4 hover:underline'>
          <Trash2 size={16} aria-hidden='true' /> Hapus
        </button>
      </div>
    </form>
  );
}
