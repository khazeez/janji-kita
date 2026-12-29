import type { PlanInput, PlanKind } from '@/types/plan';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'];
const DAYS = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];

const MONEY = /(?:^|\s)(?:rp\.?\s*(\d[\d.,]*)\s*(juta|jt|ribu|rb|k)?|(\d[\d.,]*)\s*(juta|jt|ribu|rb|k)|([1-9]\d{0,2}(?:\.\d{3})+|[1-9]\d{4,}))(?=[\s,;]|$)/i;
const PHONE = /(?:^|\s)((?:\+?62|0)[\s-]?8\d(?:[\s-]?\d){6,11})(?=[\s,;]|$)/;
const CLOCK = /(?:^|\s)(?:(?:jam|pukul|pkl\.?)\s*)?([01]?\d|2[0-3])[.:]([0-5]\d)(?:\s*(?:-|–|s\/d|sampai)\s*(\d{1,2}[.:]\d{2}))?(?:\s*wib)?(?=[\s,;:-]|$)/i;
const HOUR = /(?:^|\s)(?:jam|pukul|pkl\.?)\s*([01]?\d|2[0-3])(?:\s*(pagi|siang|sore|malam))?(?=[\s,;:-]|$)/i;
const BEFORE = '(?:(?:paling lambat|sebelum|tanggal|tgl\\.?)\\s+)*';
const NAMED_DATE = new RegExp(`(?:^|\\s)${BEFORE}(\\d{1,2})[\\s-]+(jan|feb|mar|apr|mei|jun|jul|agu|agt|ags|sep|okt|nov|des)(?:uari|ruari|et|il|i|stus|tember|ober|ember)?(?:[\\s-]+(20\\d{2}))?(?=[\\s,;]|$)`, 'i');
const SLASH_DATE = new RegExp(`(?:^|\\s)${BEFORE}(\\d{1,2})/(\\d{1,2})(?:/(20\\d{2}|\\d{2}))?(?=[\\s,;]|$)`, 'i');
// Kata sehari-hari hanya dibaca di awal atau akhir baris, supaya kalimat di tengahnya tidak terpotong
const RELATIVE = '(hari ini|besok|lusa|minggu depan|(\\d{1,3}) (hari|minggu) lagi|hari (senin|selasa|rabu|kamis|jumat|sabtu|minggu)(?: depan)?)';
const RELATIVE_START = new RegExp(`^${BEFORE}${RELATIVE}(?=[\\s,;:]|$)`, 'i');
const RELATIVE_END = new RegExp(`(?:^|\\s)${BEFORE}${RELATIVE}$`, 'i');

const iso = (date: Date) => date.toISOString().slice(0, 10);
const plus = (today: string, days: number) => iso(new Date(Date.parse(`${today}T00:00:00Z`) + days * 86400000));

function toDate(day: number, month: number, year: string | undefined, today: string) {
  const make = (y: number) => {
    const date = new Date(Date.UTC(y, month, day));
    return date.getUTCMonth() === month && date.getUTCDate() === day ? iso(date) : null;
  };
  if (year) return make(Number(year.length === 2 ? `20${year}` : year));
  // Tanpa tahun berarti tanggal terdekat yang belum lewat
  const current = Number(today.slice(0, 4));
  const date = make(current);
  return date && date >= today ? date : make(current + 1);
}

function toAmount(number: string, unit = '') {
  const digits = number.replace(/[.,]+$/, '');
  const scale = /^(jt|juta)$/i.test(unit) ? 1e6 : unit ? 1e3 : 1;
  const value = unit && /^\d+[.,]\d{1,2}$/.test(digits) ? Number(digits.replace(',', '.')) : Number(digits.replace(/[.,]/g, ''));
  return Math.round(value * scale);
}

/** Membaca satu baris catatan: "Pesan katering besok", "Dekorasi 5jt", "08.00 Akad nikah" */
export function parseNote(kind: PlanKind, line: string, today: string): PlanInput {
  const original = line.replace(/\s+/g, ' ').trim();
  const found: Omit<PlanInput, 'title'> = {};
  let text = original;
  const take = (pattern: RegExp, read: (match: RegExpMatchArray) => boolean) => {
    const match = text.match(pattern);
    if (!match || !read(match)) return false;
    text = `${text.slice(0, match.index)} ${text.slice(match.index! + match[0].length)}`.replace(/\s+/g, ' ').trim();
    return true;
  };

  if (kind === 'VENDOR') take(PHONE, (m) => !!(found.phone = m[1].replace(/[\s-]/g, '')));
  if (kind === 'VENDOR' || kind === 'BUDGET') {
    take(MONEY, (m) => {
      const amount = toAmount(m[1] || m[3] || m[5], m[2] || m[4]);
      if (!amount || amount > 999999999999) return false;
      found.amount = amount;
      return true;
    });
  }
  if (kind === 'RUNDOWN') {
    const clock = take(CLOCK, (m) => {
      found.startTime = `${m[1].padStart(2, '0')}:${m[2]}`;
      if (m[3]) found.note = `sampai ${m[3].replace(':', '.')}`;
      return true;
    });
    if (!clock) take(HOUR, (m) => {
      const part = m[2]?.toLowerCase();
      let hour = Number(m[1]);
      if (hour < 12 && (part === 'sore' || part === 'malam' || (part === 'siang' && hour < 7))) hour += 12;
      found.startTime = `${String(hour).padStart(2, '0')}:00`;
      return true;
    });
  }
  if (kind !== 'VENDOR') {
    const relative = (m: RegExpMatchArray) => {
      const word = m[1].toLowerCase();
      if (word === 'hari ini') found.dueDate = today;
      else if (word === 'besok') found.dueDate = plus(today, 1);
      else if (word === 'lusa') found.dueDate = plus(today, 2);
      else if (word === 'minggu depan') found.dueDate = plus(today, 7);
      else if (m[2]) found.dueDate = plus(today, Number(m[2]) * (m[3].toLowerCase() === 'minggu' ? 7 : 1));
      else {
        const ahead = DAYS.indexOf(m[4].toLowerCase()) - new Date(`${today}T00:00:00Z`).getUTCDay();
        found.dueDate = plus(today, ahead > 0 ? ahead : ahead + 7);
      }
      return true;
    };
    const absolute = (date: string | null) => {
      if (date) found.dueDate = date;
      return !!date;
    };
    const month = (name: string) => MONTHS.indexOf(/^ag/i.test(name) ? 'agu' : name.toLowerCase());
    if (!take(NAMED_DATE, (m) => absolute(toDate(Number(m[1]), month(m[2]), m[3], today))) &&
        !take(SLASH_DATE, (m) => absolute(toDate(Number(m[1]), Number(m[2]) - 1, m[3], today))) &&
        !take(RELATIVE_END, relative)) take(RELATIVE_START, relative);
  }

  const title = text.replace(/^[\s,;:–-]+|[\s,;:–-]+$/g, '');
  // Barisnya hanya berisi tanggal atau angka: simpan apa adanya
  return title ? { title: title.slice(0, 160), ...found } : { title: original.slice(0, 160) };
}

/** Daftar yang ditempel dari chat: satu baris jadi satu catatan, tanda butirnya dibuang */
export const splitNotes = (text: string) =>
  text.split(/\r?\n/).map((line) => line.replace(/^\s*(?:[-*•✓✅☐]|\d{1,2}[.)](?=\s))\s*/, '').trim()).filter(Boolean);
