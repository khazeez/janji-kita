'use client';

import { useState, type ReactNode } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import { addDays, daysBetween, today } from '@/lib/planTemplates';
import { Money } from './PlanForm';
import { formatPrice } from '@/lib/price';
import type { PlanItem } from '@/types/plan';

export interface ListProps {
  items: PlanItem[];
  /** Catatan yang sedang diubah diganti dengan formulirnya */
  editingId: string | null;
  renderForm: (item: PlanItem) => ReactNode;
  onEdit: (item: PlanItem) => void;
}

const formatDay = (date: string, long = false) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString('id-ID', {
    timeZone: 'UTC', day: 'numeric', month: long ? 'long' : 'short', ...(long ? { weekday: 'long', year: 'numeric' } : {}),
  });

export function dueText(date: string) {
  const days = daysBetween(today(), date);
  if (days === 0) return 'Hari ini';
  if (days === 1) return 'Besok';
  if (days < 0) return `Lewat ${-days} hari`;
  return days < 7 ? `${days} hari lagi` : formatDay(date);
}

const rowButton = 'flex min-h-14 min-w-0 flex-1 items-center py-2 text-left focus-visible:outline-2 focus-visible:outline-pink-500';

export function TaskList({ items, editingId, renderForm, onEdit, onToggle }: ListProps & { onToggle: (item: PlanItem) => void }) {
  const now = today();
  const byDate = (a: PlanItem, b: PlanItem) => (a.dueDate || '9').localeCompare(b.dueDate || '9');
  const open = items.filter((i) => !i.doneAt).sort(byDate);
  const done = items.filter((i) => i.doneAt).sort((a, b) => b.doneAt!.localeCompare(a.doneAt!));
  const week = addDays(now, 7);
  const month = addDays(now, 30);
  const groups: [string, PlanItem[]][] = [
    ['Sudah lewat tenggat', open.filter((i) => i.dueDate && i.dueDate < now)],
    ['Minggu ini', open.filter((i) => i.dueDate && i.dueDate >= now && i.dueDate <= week)],
    ['Sebulan ke depan', open.filter((i) => i.dueDate && i.dueDate > week && i.dueDate <= month)],
    ['Masih lama', open.filter((i) => i.dueDate && i.dueDate > month)],
    ['Belum ada tanggalnya', open.filter((i) => !i.dueDate)],
  ];

  const list = (rows: PlanItem[]) => (
    <ul className='divide-y divide-gray-700/60'>
      {rows.map((item) =>
        editingId === item.planId ? <li key={item.planId} className='py-3'>{renderForm(item)}</li> : (
          <li key={item.planId} className='flex items-center'>
            <button
              type='button' role='checkbox' aria-checked={!!item.doneAt} aria-label={`Beres: ${item.title}`} onClick={() => onToggle(item)}
              className='group flex h-14 w-12 flex-shrink-0 items-center focus-visible:outline-2 focus-visible:outline-pink-500'
            >
              <span className={`flex h-6 w-6 items-center justify-center rounded-lg border-2 transition-colors ${item.doneAt ? 'border-pink-600 bg-pink-600' : 'border-gray-500 group-hover:border-pink-500'}`}>
                {item.doneAt && <Check size={16} strokeWidth={3} aria-hidden='true' />}
              </span>
            </button>
            <button type='button' onClick={() => onEdit(item)} className={rowButton}>
              <span className='min-w-0 flex-1'>
                <span className={`block break-words ${item.doneAt ? 'text-gray-400 line-through' : 'font-medium'}`}>{item.title}</span>
                {item.note && <span className='block truncate text-sm text-gray-400'>{item.note}</span>}
              </span>
              {item.dueDate && !item.doneAt && (
                <span className={`ml-3 flex-shrink-0 text-sm ${item.dueDate < now ? 'font-medium text-red-400' : 'text-gray-300'}`}>{dueText(item.dueDate)}</span>
              )}
            </button>
          </li>
        )
      )}
    </ul>
  );

  return (
    <div className='space-y-8'>
      {groups.filter(([, rows]) => rows.length).map(([label, rows]) => (
        <section key={label}>
          <h2 className='mb-1 font-semibold'>{label}</h2>
          {list(rows)}
        </section>
      ))}
      {!open.length && done.length > 0 && <p className='py-6 text-center text-lg font-semibold'>Semua beres. Tinggal menikmati harinya.</p>}
      {done.length > 0 && (
        <details className='group/done'>
          <summary className='flex min-h-11 cursor-pointer list-none items-center gap-2 text-gray-300 [&::-webkit-details-marker]:hidden'>
            <ChevronRight size={18} aria-hidden='true' className='transition-transform group-open/done:rotate-90' /> {done.length} sudah beres
          </summary>
          {list(done)}
        </details>
      )}
    </div>
  );
}

/** Batas budget: tampil sebagai angka, diketuk untuk mengubah */
function BudgetLimit({ limit, spending, onSave }: { limit: number; spending: number; onSave: (amount: number) => Promise<boolean> }) {
  const [value, setValue] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const left = limit - spending;

  if (value !== null) {
    return (
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          if (await onSave(Number(value))) setValue(null);
          setBusy(false);
        }}
        className='flex max-w-md items-end gap-2'
      >
        <div className='min-w-0 flex-1'><Money label='Batas budget' value={value} onChange={setValue} /></div>
        <button disabled={busy} className='min-h-11 rounded-xl bg-pink-600 px-5 text-sm font-semibold hover:bg-pink-500 disabled:opacity-50'>Simpan</button>
        <button type='button' onClick={() => setValue(null)} className='min-h-11 rounded-xl px-3 text-sm text-gray-300 hover:bg-gray-700'>Batal</button>
      </form>
    );
  }
  if (!limit) {
    return (
      <button type='button' onClick={() => setValue('')} className='min-h-11 text-left font-medium text-pink-400 underline underline-offset-4'>
        Tentukan batas budget dulu
      </button>
    );
  }
  return (
    <div>
      <div className='flex flex-wrap items-baseline justify-between gap-x-6'>
        <p className={`text-lg font-semibold ${left < 0 ? 'text-red-400' : ''}`}>
          {left < 0 ? `Kelebihan ${formatPrice(-left)}` : left === 0 ? 'Pas, budgetnya terpakai semua' : `Masih ada ruang ${formatPrice(left)}`}
        </p>
        <button type='button' onClick={() => setValue(String(limit))} className='min-h-11 text-sm text-gray-300 underline underline-offset-4'>Budget {formatPrice(limit)}, ubah</button>
      </div>
      <div aria-hidden='true' className='h-2 overflow-hidden rounded-full bg-gray-700'>
        <div className={`h-full origin-left ${left < 0 ? 'bg-red-500' : 'bg-pink-500'}`} style={{ transform: `scaleX(${Math.min(1, spending / limit)})` }} />
      </div>
    </div>
  );
}

export function BudgetList({ items, editingId, renderForm, onEdit, portions, limit, onLimit, children }: ListProps & { children?: ReactNode; portions: ReactNode; limit: number; onLimit: (amount: number) => Promise<boolean> }) {
  const planned = items.reduce((sum, i) => sum + Math.max(i.amount, i.paid), 0);
  const paid = items.reduce((sum, i) => sum + i.paid, 0);
  const owed = items.reduce((sum, i) => sum + Math.max(0, i.amount - i.paid), 0);
  const now = today();

  return (
    <div>
      <dl className='flex flex-wrap items-end gap-x-10 gap-y-4'>
        <div>
          <dt className='text-sm text-gray-300'>Masih harus dibayar</dt>
          <dd className='text-3xl font-bold tabular-nums sm:text-4xl'>{formatPrice(owed)}</dd>
        </div>
        <div>
          <dt className='text-sm text-gray-300'>Sudah dibayar</dt>
          <dd className='text-lg font-semibold tabular-nums'>{formatPrice(paid)}</dd>
        </div>
        <div>
          <dt className='text-sm text-gray-300'>Perkiraan total</dt>
          <dd className='text-lg font-semibold tabular-nums'>{formatPrice(planned)}</dd>
        </div>
      </dl>
      <div className='mt-5'><BudgetLimit limit={limit} spending={planned} onSave={onLimit} /></div>
      {portions}
      <ul className='mt-6 divide-y divide-gray-700/60'>
        {items.map((item) => {
          if (editingId === item.planId) return <li key={item.planId} className='py-3'>{renderForm(item)}</li>;
          const left = item.amount - item.paid;
          const settled = item.amount > 0 && left <= 0;
          return (
            <li key={item.planId}>
              <button type='button' onClick={() => onEdit(item)} className={`${rowButton} w-full`}>
                <span className='min-w-0 flex-1'>
                  <span className='block break-words font-medium'>{item.title}</span>
                  <span className='block truncate text-sm text-gray-400'>
                    {[item.note, item.dueDate && left > 0 && `lunasi sebelum ${formatDay(item.dueDate)}`].filter(Boolean).join(' · ')}
                  </span>
                </span>
                <span className='ml-3 flex-shrink-0 text-right'>
                  <span className={`block tabular-nums ${item.amount || item.paid ? 'font-semibold' : 'text-sm text-pink-400'}`}>{item.amount || item.paid ? formatPrice(item.amount || item.paid) : 'Isi biayanya'}</span>
                  {item.amount > 0 && (
                    <span className={`block text-sm ${settled ? 'text-green-400' : item.dueDate && item.dueDate < now ? 'text-red-400' : 'text-gray-400'}`}>
                      {settled ? 'Lunas' : item.paid ? `kurang ${formatPrice(left)}` : 'Belum dibayar'}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      {children}
    </div>
  );
}

/** Urut hari lalu jam; yang belum ada jamnya di bawah */
export const sortRundown = (items: PlanItem[]) =>
  [...items].sort((a, b) => `${a.dueDate || '9'} ${a.startTime || '99'}`.localeCompare(`${b.dueDate || '9'} ${b.startTime || '99'}`));

const clock = (time: string) => time.slice(0, 5).replace(':', '.');

/** Susunan acara sebagai teks, untuk dikirim ke grup panitia */
export function rundownText(title: string, items: PlanItem[]) {
  let day: string | null | undefined;
  const lines = [`*Susunan acara ${title}*`];
  for (const item of sortRundown(items)) {
    if (item.dueDate !== day) {
      day = item.dueDate;
      lines.push('', day ? `*${formatDay(day, true)}*` : '*Tanggal menyusul*');
    }
    lines.push(`${item.startTime ? clock(item.startTime) : '--.--'}  ${item.title}${item.note ? ` (${item.note})` : ''}`);
  }
  return lines.join('\n');
}

export function RundownList({ items, editingId, renderForm, onEdit }: ListProps) {
  const sorted = sortRundown(items);
  const days = [...new Set(sorted.map((i) => i.dueDate))];
  return (
    <div className='space-y-8'>
      {days.map((day) => (
        <section key={day}>
          <h2 className='mb-3 font-semibold'>{day ? formatDay(day, true) : 'Belum ada tanggalnya'}</h2>
          <ol className='relative before:absolute before:bottom-7 before:left-[4.4rem] before:top-7 before:w-px before:bg-gray-600'>
            {sorted.filter((i) => i.dueDate === day).map((item) =>
              editingId === item.planId ? <li key={item.planId} className='relative py-3'>{renderForm(item)}</li> : (
                <li key={item.planId}>
                  <button type='button' onClick={() => onEdit(item)} className={`${rowButton} w-full`}>
                    <span className='w-16 flex-shrink-0 font-semibold tabular-nums text-pink-400'>{item.startTime ? clock(item.startTime) : 'Jam?'}</span>
                    <span aria-hidden='true' className='relative h-3 w-3 flex-shrink-0 rounded-full border-2 border-pink-500 bg-gray-900' />
                    <span className='ml-4 min-w-0 flex-1'>
                      <span className='block break-words font-medium'>{item.title}</span>
                      {item.note && <span className='block truncate text-sm text-gray-400'>{item.note}</span>}
                    </span>
                  </button>
                </li>
              )
            )}
          </ol>
        </section>
      ))}
    </div>
  );
}
