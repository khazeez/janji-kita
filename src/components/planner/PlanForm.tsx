'use client';

import { useState } from 'react';
import { Loader2, Trash2 } from 'lucide-react';
import type { PlanInput, PlanItem, PlanKind } from '@/types/plan';

const field =
  'w-full min-h-11 min-w-0 rounded-xl bg-gray-900 border border-gray-600 text-base sm:text-sm text-white placeholder-gray-400 [color-scheme:dark] focus:outline-none focus:ring-2 focus:ring-pink-500';

type FormKind = Exclude<PlanKind, 'LIMIT'>;

const TEXT: Record<FormKind, { title: string; example: string; note: string; noteExample: string; date: string }> = {
  TASK: { title: 'Apa yang perlu dikerjakan?', example: 'Pesan katering', note: 'Siapa yang mengurus?', noteExample: 'Kakak', date: 'Paling lambat' },
  VENDOR: { title: 'Nama vendor', example: 'Dapur Bu Tini', note: 'Catatan', noteExample: 'Ramah, bisa tes rasa', date: '' },
  BUDGET: { title: 'Untuk apa?', example: 'Dekorasi', note: 'Vendor', noteExample: 'Nama toko atau orangnya', date: 'Lunasi sebelum' },
  RUNDOWN: { title: 'Acaranya apa?', example: 'Sambutan keluarga', note: 'Siapa yang bertugas?', noteExample: 'Om Hadi', date: 'Tanggal' },
};

const digits = (text: string) => text.replace(/\D/g, '').slice(0, 12);
const grouped = (text: string) => (text ? Number(text).toLocaleString('id-ID') : '');

export function Money({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  return (
    <label className='grid content-start gap-1.5 text-sm text-gray-300'>
      <span>{label}</span>
      <span className='relative block'>
        <span className='absolute left-4 top-1/2 -translate-y-1/2 text-gray-400'>Rp</span>
        <input inputMode='numeric' placeholder='0' value={grouped(value)} onChange={(e) => onChange(digits(e.target.value))} className={`${field} pl-11 pr-3`} />
      </span>
    </label>
  );
}

/** Formulir tambah atau ubah satu catatan planner */
export default function PlanForm({ kind, item, category, defaultDate = '', onSave, onDelete, onClose }: {
  kind: FormKind;
  item?: PlanItem;
  /** Jenis vendor untuk vendor baru */
  category?: string;
  defaultDate?: string;
  /** Mengembalikan true kalau berhasil disimpan */
  onSave: (input: PlanInput) => Promise<boolean>;
  onDelete?: () => Promise<void>;
  onClose: () => void;
}) {
  const [form, setForm] = useState({
    title: item?.title || '', note: item?.note || '', dueDate: item ? item.dueDate || '' : defaultDate,
    phone: item?.phone || '', startTime: item?.startTime?.slice(0, 5) || '', amount: item?.amount ? String(item.amount) : '', paid: item?.paid ? String(item.paid) : '',
  });
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (value: string) => setForm((f) => ({ ...f, [key]: value }));
  const text = TEXT[kind];

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const input: PlanInput = { title: form.title, note: form.note };
    if (kind !== 'VENDOR') input.dueDate = form.dueDate || null;
    if (kind === 'VENDOR') Object.assign(input, { phone: form.phone, amount: Number(form.amount), ...(category ? { category } : {}) });
    if (kind === 'RUNDOWN') input.startTime = form.startTime || null;
    if (kind === 'BUDGET') Object.assign(input, { amount: Number(form.amount), paid: Number(form.paid) });
    const saved = await onSave(input);
    setBusy(false);
    if (!saved) return;
    if (item) onClose();
    else setForm((f) => ({ ...f, title: '', note: '', phone: '', startTime: '', amount: '', paid: '' }));
  };

  return (
    <form onSubmit={submit} onKeyDown={(e) => e.key === 'Escape' && onClose()} className='grid grid-cols-2 gap-3 rounded-2xl bg-gray-800 p-4 sm:p-5'>
      <label className='col-span-2 grid content-start gap-1.5 text-sm text-gray-300 sm:col-span-1'>
        <span>{text.title}</span>
        <input autoFocus required maxLength={160} placeholder={text.example} value={form.title} onChange={(e) => set('title')(e.target.value)} className={`${field} px-4`} />
      </label>
      <label className='col-span-2 grid content-start gap-1.5 text-sm text-gray-300 sm:col-span-1'>
        <span>{text.note} (opsional)</span>
        <input maxLength={120} placeholder={text.noteExample} value={form.note} onChange={(e) => set('note')(e.target.value)} className={`${field} px-4`} />
      </label>
      {kind === 'BUDGET' && (
        <>
          <Money label='Perkiraan biaya' value={form.amount} onChange={set('amount')} />
          <Money label='Sudah dibayar' value={form.paid} onChange={set('paid')} />
        </>
      )}
      {kind === 'VENDOR' ? (
        <>
          <label className='grid content-start gap-1.5 text-sm text-gray-300'>
            <span>Nomor WhatsApp</span>
            <input type='tel' maxLength={30} placeholder='0812…' value={form.phone} onChange={(e) => set('phone')(e.target.value)} className={`${field} px-4`} />
          </label>
          <Money label='Harga penawaran' value={form.amount} onChange={set('amount')} />
        </>
      ) : (
        <label className={`grid content-start gap-1.5 text-sm text-gray-300 ${kind === 'RUNDOWN' ? '' : 'col-span-2 sm:col-span-1'}`}>
          <span>{text.date}</span>
          <input type='date' value={form.dueDate} onChange={(e) => set('dueDate')(e.target.value)} className={`${field} px-3`} />
        </label>
      )}
      {kind === 'RUNDOWN' && (
        <label className='grid content-start gap-1.5 text-sm text-gray-300'>
          <span>Jam (WIB)</span>
          <input type='time' value={form.startTime} onChange={(e) => set('startTime')(e.target.value)} className={`${field} px-3`} />
        </label>
      )}
      <div className='col-span-2 flex flex-wrap gap-2 pt-1'>
        <button disabled={busy} className='flex min-h-11 items-center gap-2 rounded-xl bg-pink-600 px-5 text-sm font-semibold hover:bg-pink-500 disabled:opacity-50'>
          {busy && <Loader2 size={16} className='animate-spin' aria-hidden='true' />} Simpan
        </button>
        <button type='button' onClick={onClose} className='min-h-11 rounded-xl px-4 text-sm font-medium text-gray-300 hover:bg-gray-700'>{item ? 'Batal' : 'Tutup'}</button>
        {onDelete && (
          <button type='button' disabled={busy} onClick={onDelete} className='ml-auto flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm font-medium text-red-400 hover:bg-gray-700'>
            <Trash2 size={16} aria-hidden='true' /> Hapus
          </button>
        )}
      </div>
    </form>
  );
}
