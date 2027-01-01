'use client';

import { useRef, useState } from 'react';
import { Check, Loader2, Plus } from 'lucide-react';
import { field, primaryButton } from '@/components/layout/dashboard-ui/styles';
import { eventName } from '@/lib/invitation';
import type { InvitationEvent } from '@/types/interface';

export type GuestFields = { name: string; phone: string; group: string; maxPax: string; eventIds: string[] };
const EMPTY: GuestFields = { name: '', phone: '', group: '', maxPax: '2', eventIds: [] };
const inputClass = `${field} w-full`;

/** Pilihan acara: tanpa yang dicentang berarti semua */
export function EventPicker({ events, value, onChange }: { events: InvitationEvent[]; value: string[]; onChange: (ids: string[]) => void }) {
  return (
    <fieldset className='text-sm text-gray-300'>
      <legend>Acara yang dilihat tamu</legend>
      <div className='mt-1 flex flex-wrap gap-x-5'>
        {events.map((e) => (
          <label key={e.eventId} className='flex min-h-11 cursor-pointer items-center gap-2'>
            <input type='checkbox' className='h-5 w-5 accent-pink-600' checked={!value.length || value.includes(e.eventId)}
              onChange={(input) => {
                const now = value.length ? value : events.map((x) => x.eventId);
                const next = input.target.checked ? [...now, e.eventId] : now.filter((id) => id !== e.eventId);
                if (next.length) onChange(next.length === events.length ? [] : next); // minimal satu acara
              }} />
            {eventName(e)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Isian tamu untuk menambah (tanpa `initial`) dan mengubah. `onSave` mengembalikan true kalau tersimpan. */
export default function GuestForm({ events, busy, initial, onSave, children }: {
  events: InvitationEvent[]; busy: boolean; initial?: GuestFields; onSave: (fields: GuestFields) => Promise<boolean>; children?: React.ReactNode;
}) {
  const [form, setForm] = useState(initial || EMPTY);
  const nameRef = useRef<HTMLInputElement>(null);
  const set = (key: keyof GuestFields) => (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [key]: e.target.value });

  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        // Grup, jatah, dan acara dibiarkan: tamu berikutnya biasanya dari rombongan yang sama
        if (await onSave(form) && !initial) {
          setForm({ ...form, name: '', phone: '' });
          nameRef.current?.focus();
        }
      }}
      className='grid grid-cols-2 items-end gap-3 lg:grid-cols-[2fr_1.5fr_1.2fr_6rem]'
    >
      <label className='col-span-2 space-y-1.5 text-sm text-gray-300 lg:col-span-1'>
        <span>Nama tamu</span>
        <input ref={nameRef} data-nama-tamu required maxLength={120} autoComplete='off' placeholder='Ahmad Setiawan' value={form.name} onChange={set('name')} className={inputClass} />
      </label>
      <label className='col-span-2 space-y-1.5 text-sm text-gray-300 lg:col-span-1'>
        <span>Nomor WhatsApp (opsional)</span>
        <input type='tel' maxLength={30} autoComplete='off' placeholder='08123456789' value={form.phone} onChange={set('phone')} className={inputClass} />
      </label>
      <label className='space-y-1.5 text-sm text-gray-300'>
        <span>Grup (opsional)</span>
        <input maxLength={60} placeholder='Kantor' value={form.group} onChange={set('group')} className={inputClass} />
      </label>
      <label className='space-y-1.5 text-sm text-gray-300'>
        <span>Maks. orang</span>
        <input type='number' inputMode='numeric' min={1} max={50} required value={form.maxPax} onChange={set('maxPax')} className={inputClass} />
      </label>
      {events.length > 1 && <div className='col-span-full'><EventPicker events={events} value={form.eventIds} onChange={(eventIds) => setForm({ ...form, eventIds })} /></div>}
      <div className='col-span-full flex flex-wrap items-center gap-2'>
        <button disabled={busy} className={`${primaryButton} max-sm:flex-1`}>
          {busy ? <Loader2 size={16} className='animate-spin' /> : initial ? <Check size={16} /> : <Plus size={16} />} {initial ? 'Simpan' : 'Simpan tamu'}
        </button>
        {children}
      </div>
    </form>
  );
}
