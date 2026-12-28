// Semua jam acara diisi dan ditampilkan dalam WIB, tidak bergantung zona waktu perangkat atau server.
const TIME_ZONE = 'Asia/Jakarta';
const WIB_OFFSET = 7 * 3600000;

/** "2026-05-01T10:00" (WIB) → ISO. Kosong kalau tidak valid. */
export function fromWibInput(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return '';
  const date = new Date(`${value}:00+07:00`);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

/** ISO → nilai untuk <input type="datetime-local"> dalam WIB */
export function toWibInput(iso?: string) {
  const time = new Date(iso || '').getTime();
  return Number.isNaN(time) ? '' : new Date(time + WIB_OFFSET).toISOString().slice(0, 16);
}

export function formatEventDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('id-ID', {
    timeZone: TIME_ZONE, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

const formatTime = (date: Date) =>
  date.toLocaleTimeString('id-ID', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' });

/** Jam selesai yang sama dengan jam mulai berarti belum ditentukan */
export function hasEndTime(start: string, end?: string) {
  return !!end && new Date(end).getTime() > new Date(start).getTime();
}

export function formatEventTime(start: string, end?: string) {
  const from = new Date(start);
  if (Number.isNaN(from.getTime())) return '';
  return hasEndTime(start, end) ? `${formatTime(from)} – ${formatTime(new Date(end!))} WIB` : `${formatTime(from)} WIB – selesai`;
}
