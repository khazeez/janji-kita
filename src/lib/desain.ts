import type { AllInvitationData } from '@/types/interface';
import { invitationTitle } from './invitation';
import { invitationState } from './invitationState';
import { KEBIJAKAN } from './kebijakan';

/** Nama desain di dashboard; hanya pemiliknya yang melihat */
export const namaDesain = (d: AllInvitationData) => d.projectName?.trim() || invitationTitle(d);
/** Membuka undangan menambah hitungan di barisnya, jadi yang dilihat waktu isinya terakhir berubah */
export const terakhirDiubah = (d: AllInvitationData) =>
  [d.invitationDocument?.updatedAt, d.invitationDataUser?.updatedAt, d.createdAt].filter((t): t is string => !!t).sort((a, b) => Date.parse(b) - Date.parse(a))[0];
export const sisaHari = (d: AllInvitationData, kini = Date.now()) => (d.expiredAt ? Math.ceil((Date.parse(d.expiredAt) - kini) / 86400000) : null);
/** Masih aktif, tapi sebentar lagi habis */
export function segeraHabis(d: AllInvitationData, kini = Date.now()) {
  const sisa = sisaHari(d, kini);
  return invitationState(d) === 'active' && sisa !== null && sisa <= KEBIJAKAN.hariPengingat;
}
export const STATUS = { draft: 'Draf', active: 'Aktif', expired: 'Masa aktif habis' } as const;

export const tanggalPendek = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
export function waktuLalu(iso: string, kini = Date.now()) {
  const menit = Math.round((kini - Date.parse(iso)) / 60000);
  if (menit < 2) return 'baru saja';
  if (menit < 60) return `${menit} menit lalu`;
  if (menit < 1440) return `${Math.round(menit / 60)} jam lalu`;
  return menit < 10080 ? `${Math.round(menit / 1440)} hari lalu` : tanggalPendek(iso);
}

/** Acara berikutnya; kalau semuanya sudah lewat, acara yang terakhir */
export function acaraTerdekat(d: AllInvitationData, kini = Date.now()) {
  const acara = (d.invitationEvent || []).filter((e) => !Number.isNaN(Date.parse(e.startTime))).sort((a, b) => Date.parse(a.startTime) - Date.parse(b.startTime));
  return acara.find((e) => Date.parse(e.startTime) > kini) ?? acara.at(-1);
}
/** Sisa waktu menuju acara, sampai hitungan menit */
export function hitungMundur(mulai: string, kini = Date.now()): { utama: string; rinci: string } {
  const menit = Math.ceil((Date.parse(mulai) - kini) / 60000);
  if (menit <= 0) return { utama: menit > -720 ? 'Sudah dimulai' : 'Sudah lewat', rinci: '' };
  const [hari, jam, sisa] = [Math.floor(menit / 1440), Math.floor((menit % 1440) / 60), menit % 60];
  if (hari) return { utama: `${hari} hari`, rinci: `${jam} jam ${sisa} menit lagi` };
  return { utama: jam ? `${jam} jam ${sisa} menit lagi` : `${sisa} menit lagi`, rinci: '' };
}
/** Link habis sebelum acaranya */
export const linkKurang = (d: AllInvitationData, kini = Date.now()) => { const a = acaraTerdekat(d, kini); return !!a && !!d.expiredAt && Date.parse(a.startTime) > Date.parse(d.expiredAt); };
