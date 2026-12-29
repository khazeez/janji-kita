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
  /** Catatan yang baru ditulis, distabilo sebentar supaya kelihatan masuk ke mana */
  freshIds: string[];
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

/** Satu baris di kertas: tepi kiri untuk centang atau jam, sisanya tulisan */
export function PaperRow({ item, fresh, margin, children }: { item: PlanItem; fresh: boolean; margin?: ReactNode; children: ReactNode }) {
  return (
    <li id={`catatan-${item.planId}`} className={`baris-tulis flex scroll-mb-10 scroll-mt-28 items-center ${fresh ? 'baru-ditulis' : ''}`}>
      {margin || <span className='tepi-kiri' />}
      {children}
    </li>
  );
}

export function PaperHeading({ children }: { children: ReactNode }) {
  return <h2 className='isi-kanan judul baris-tulis pb-1 pt-7 text-2xl leading-tight'>{children}</h2>;
}

/** Kotak centang di tepi kiri kertas */
export function Tick({ checked, label, disabled, onToggle }: { checked: boolean; label: string; disabled?: boolean; onToggle: () => void }) {
  return (
    <button type='button' role='checkbox' aria-checked={checked} aria-label={label} disabled={disabled} onClick={onToggle} className='tepi-kiri group h-14 focus-visible:outline-2 focus-visible:outline-pink-500'>
      <span className={`coret relative h-6 w-6 ${checked ? '' : 'opacity-60 group-hover:opacity-100'}`}>
        {checked && (
          <svg viewBox='0 0 24 24' aria-hidden='true' className='absolute -right-1.5 -top-2 h-7 w-7 fill-none stroke-pink-500 [stroke-linecap:round] [stroke-linejoin:round] [stroke-width:3.5]'>
            <path d='M4 13c2 2 3.5 4 5 7C12 13 16 7 21 3' />
          </svg>
        )}
      </span>
    </button>
  );
}

const rowButton = 'flex min-h-14 min-w-0 flex-1 items-center py-2 text-left focus-visible:outline-2 focus-visible:outline-pink-500';

export function TaskList({ items, editingId, renderForm, onEdit, freshIds, onToggle }: ListProps & { onToggle: (item: PlanItem) => void }) {
  // Yang baru dicentang tetap di tempatnya dalam keadaan dicoret, jadi salah ketuk gampang dibatalkan
  const [justDone, setJustDone] = useState<string[]>([]);
  const now = today();
  const byDate = (a: PlanItem, b: PlanItem) => (a.dueDate || '9').localeCompare(b.dueDate || '9');
  const open = items.filter((i) => !i.doneAt || justDone.includes(i.planId)).sort(byDate);
  const done = items.filter((i) => i.doneAt && !justDone.includes(i.planId)).sort((a, b) => b.doneAt!.localeCompare(a.doneAt!));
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
    <ul>
      {rows.map((item) =>
        editingId === item.planId ? <li key={item.planId} className='baris-tulis'>{renderForm(item)}</li> : (
          <PaperRow
            key={item.planId} item={item} fresh={freshIds.includes(item.planId)}
            margin={<Tick checked={!!item.doneAt} label={`Beres: ${item.title}`} onToggle={() => { if (!item.doneAt) setJustDone((ids) => [...ids, item.planId]); onToggle(item); }} />}
          >
            <button type='button' onClick={() => onEdit(item)} className={rowButton}>
              <span className='min-w-0 flex-1'>
                <span className={`block break-words ${item.doneAt ? 'text-gray-400 line-through decoration-2' : ''}`}>{item.title}</span>
                {item.note && <span className='block truncate text-sm text-gray-400'>{item.note}</span>}
              </span>
              {item.dueDate && !item.doneAt && (
                <span className={`ml-3 flex-shrink-0 text-sm ${item.dueDate < now ? 'font-medium text-red-400' : 'text-gray-300'}`}>{dueText(item.dueDate)}</span>
              )}
            </button>
          </PaperRow>
        )
      )}
    </ul>
  );

  return (
    <>
      {items.length > 0 && items.every((i) => i.doneAt) && <p className='isi-kanan judul baris-tulis py-4 text-2xl'>Semua beres. Tinggal menikmati harinya.</p>}
      {groups.filter(([, rows]) => rows.length).map(([label, rows]) => (
        <section key={label}>
          <PaperHeading>{label}</PaperHeading>
          {list(rows)}
        </section>
      ))}
      {done.length > 0 && (
        <details className='group/done'>
          <summary className='isi-kanan baris-tulis flex min-h-14 cursor-pointer list-none items-center gap-2 text-gray-300 [&::-webkit-details-marker]:hidden'>
            <ChevronRight size={18} aria-hidden='true' className='transition-transform group-open/done:rotate-90' /> {done.length} sudah beres
          </summary>
          {list(done)}
        </details>
      )}
    </>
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
        <div className='min-w-0 flex-1'><Money autoFocus label='Batas budget' value={value} onChange={setValue} /></div>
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

export function BudgetList({ items, editingId, renderForm, onEdit, freshIds, portions, limit, onLimit, children }: ListProps & { children?: ReactNode; portions: ReactNode; limit: number; onLimit: (amount: number) => Promise<boolean> }) {
  const planned = items.reduce((sum, i) => sum + Math.max(i.amount, i.paid), 0);
  const paid = items.reduce((sum, i) => sum + i.paid, 0);
  const owed = items.reduce((sum, i) => sum + Math.max(0, i.amount - i.paid), 0);
  const now = today();

  return (
    <>
      <div className='isi-kanan baris-tulis py-4'>
        <p className='text-sm text-gray-300'>Masih harus dibayar</p>
        <p className='text-3xl font-bold tabular-nums sm:text-4xl'>{formatPrice(owed)}</p>
        <div className='mt-2'><BudgetLimit limit={limit} spending={planned} onSave={onLimit} /></div>
        {portions}
      </div>
      <ul>
        {items.map((item) => {
          if (editingId === item.planId) return <li key={item.planId} className='baris-tulis'>{renderForm(item)}</li>;
          const left = item.amount - item.paid;
          const settled = item.amount > 0 && left <= 0;
          const detail = [item.note, item.dueDate && left > 0 && `lunasi sebelum ${formatDay(item.dueDate)}`].filter(Boolean).join(' · ');
          return (
            <PaperRow key={item.planId} item={item} fresh={freshIds.includes(item.planId)} margin={settled && <span className='tepi-kiri text-green-400'><Check size={22} strokeWidth={3} aria-hidden='true' /></span>}>
              <button type='button' onClick={() => onEdit(item)} className={rowButton}>
                <span className='min-w-0 flex-1'>
                  <span className='block break-words'>{item.title}</span>
                  {detail && <span className='block truncate text-sm text-gray-400'>{detail}</span>}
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
            </PaperRow>
          );
        })}
      </ul>
      {/* Dijumlah di bawah, seperti hitungan di kertas */}
      <dl className='isi-kanan border-t-2 border-(--tinta) py-3 tabular-nums'>
        <div className='flex justify-between gap-4 py-1 font-semibold'><dt>Perkiraan total</dt><dd>{formatPrice(planned)}</dd></div>
        <div className='flex justify-between gap-4 py-1 text-gray-300'><dt>Sudah dibayar</dt><dd>{formatPrice(paid)}</dd></div>
      </dl>
      {children}
    </>
  );
}

/** Urut hari lalu jam; yang belum ada jamnya di bawah */
export const sortRundown = (items: PlanItem[]) =>
  [...items].sort((a, b) => `${a.dueDate || '9'} ${a.startTime || '99'}`.localeCompare(`${b.dueDate || '9'} ${b.startTime || '99'}`));

export const clock = (time: string) => time.slice(0, 5).replace(':', '.');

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

export function RundownList({ items, editingId, renderForm, onEdit, freshIds }: ListProps) {
  const sorted = sortRundown(items);
  const days = [...new Set(sorted.map((i) => i.dueDate))];
  return days.map((day) => (
    <section key={day}>
      <PaperHeading>{day ? formatDay(day, true) : 'Belum ada tanggalnya'}</PaperHeading>
      <ol>
        {sorted.filter((i) => i.dueDate === day).map((item) =>
          editingId === item.planId ? <li key={item.planId} className='baris-tulis'>{renderForm(item)}</li> : (
            <PaperRow
              key={item.planId} item={item} fresh={freshIds.includes(item.planId)}
              margin={<button type='button' tabIndex={-1} aria-hidden='true' onClick={() => onEdit(item)} className='tepi-kiri h-14 text-sm font-semibold tabular-nums text-pink-400'>{item.startTime ? clock(item.startTime) : 'Jam?'}</button>}
            >
              <button type='button' onClick={() => onEdit(item)} className={rowButton}>
                <span className='min-w-0 flex-1'>
                  <span className='sr-only'>{item.startTime ? `Jam ${clock(item.startTime)}, ` : 'Belum ada jamnya, '}</span>
                  <span className='block break-words'>{item.title}</span>
                  {item.note && <span className='block truncate text-sm text-gray-400'>{item.note}</span>}
                </span>
              </button>
            </PaperRow>
          )
        )}
      </ol>
    </section>
  ));
}
