import { formatEventDate, formatEventTime, toWibInput } from '@/lib/eventTime';
import type { BagianKanvas, ElBingkai, ElFungsi, ElTeks, Foto, Fungsi, Isian } from '@/lib/dokumen';
import { hasGifts, type InvitationView } from '@/lib/invitation';
import type { AllInvitationData } from '@/types/interface';

interface Sumber { data: AllInvitationData; view: InvitationView }

const ig = (s?: string) => (s?.trim() ? `@${s.trim().replace(/^@/, '')}` : '');

/** Tulisan dari data acara, kosong kalau datanya belum diisi */
export function nilaiIsian(isian: Isian, { data, view }: Sumber): string {
  const u = data.invitationDataUser;
  const acara = view.events[0];
  return {
    nama: view.title,
    nama1: u.groomNickName, nama2: u.brideNickName, lengkap1: u.groomFullName, lengkap2: u.brideFullName,
    ortu1: u.groomParentName, ortu2: u.brideParentName,
    ig1: ig(u.groomInstagram), ig2: ig(u.brideInstagram),
    tanggal: acara && formatEventDate(acara.startTime), angkahari: acara && toWibInput(acara.startTime).slice(8, 10), angkabulan: acara && toWibInput(acara.startTime).slice(5, 7), jam: acara && formatEventTime(acara.startTime, acara.endTime),
    tempat: acara?.location, alamat: acara?.locationDetail,
  }[isian]?.trim() || '';
}

/** Foto bingkainya sendiri, atau foto dari data acara */
export function fotoBingkai(e: ElBingkai, { data, view }: Sumber): Foto | undefined {
  if (e.foto || !e.isian) return e.foto;
  const u = data.invitationDataUser;
  const src = { foto1: u.groomPhotoUrl, foto2: u.bridePhotoUrl, utama: view.photos[0] }[e.isian];
  return src ? { src, x: 50, y: 25, zoom: 1 } : undefined;
}
/** Huruf depan namanya, selama fotonya belum ada */
export const inisialBingkai = (e: ElBingkai, { data: { invitationDataUser: u } }: Sumber) =>
  (e.isian === 'foto1' ? u.groomFullName || u.groomNickName : e.isian === 'foto2' ? u.brideFullName || u.brideNickName : '')?.trim().charAt(0).toUpperCase() || '';

/** Bagian yang semua isinya belum ada datanya tidak ditampilkan ke tamu */
export function bagianKosong(b: BagianKanvas, sumber: Sumber) {
  const el = b.elemen.filter((e) => !e.sembunyi);
  const blok = el.filter((e): e is ElFungsi => e.jenis === 'fungsi');
  if (blok.length) return blok.every((e) => e.lentur && !fungsiTerisi(e.fungsi, sumber));
  return el.some((e) => e.jenis === 'bingkai') && el.every((e) => (e.jenis === 'bingkai' ? !fotoBingkai(e, sumber) : e.jenis === 'aset' || e.jenis === 'bentuk' || e.jenis === 'gambar'));
}
/** Blok yang tidak butuh data selalu terisi */
export function fungsiTerisi(f: Fungsi, { data, view }: Sumber) {
  switch (f) {
    case 'hitung': case 'acara': case 'bulan': case 'kalender': return view.events.length > 0;
    case 'galeri': return view.photos.length > 0;
    case 'cerita': return !!data.invitationDataUser.loveStory?.some((m) => m.title || m.description);
    case 'hadiah': return hasGifts(data.invitationGift);
    default: return true;
  }
}

/** Yang belum diisi memakai tulisan contohnya di editor, dan tidak tampil ke tamu */
export function isianTeks(e: ElTeks, sumber: Sumber & { editor: boolean }) {
  if (!e.isian) return e.isi;
  const nilai = nilaiIsian(e.isian, sumber);
  return nilai ? `${e.awalan ? `${e.awalan} ` : ''}${nilai}` : sumber.editor ? e.isi : '';
}
