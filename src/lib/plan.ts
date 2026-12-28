import { toText } from '@/lib/guests';

const MAX_MONEY = 1_000_000_000_000;

const toMoney = (value: unknown) => {
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? Math.min(Math.max(n, 0), MAX_MONEY) : 0;
};
const toDate = (value: unknown) => {
  const text = String(value ?? '');
  const date = new Date(`${text}T00:00:00Z`);
  // Menolak tanggal yang tidak ada, misalnya 31 Februari
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text) ? text : null;
};
const toTime = (value: unknown) => String(value ?? '').match(/^([01]\d|2[0-3]):[0-5]\d/)?.[0] ?? null;

const CLEAN: Record<string, [column: string, clean: (value: unknown) => unknown]> = {
  title: ['TITLE', (v) => toText(v, 160)],
  note: ['NOTE', (v) => toText(v, 120) || null],
  category: ['CATEGORY', (v) => toText(v, 60) || null],
  phone: ['PHONE', (v) => toText(v, 30) || null],
  dueDate: ['DUE_DATE', toDate],
  startTime: ['START_TIME', toTime],
  amount: ['AMOUNT', toMoney],
  paid: ['PAID', toMoney],
};

/** Isian pengguna → kolom database. Yang tidak dikirim tidak ikut diubah. */
export function toPlanColumns(input: Record<string, unknown>) {
  return Object.fromEntries(
    Object.entries(CLEAN).filter(([key]) => key in input).map(([key, [column, clean]]) => [column, clean(input[key])])
  );
}
