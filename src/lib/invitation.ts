import type { AllInvitationData, InvitationEvent, InvitationGift } from '@/types/interface';
import { CATEGORY_INFO, toCategory } from '@/lib/eventCategory';

type Titled = Pick<AllInvitationData, 'invitationDataUser' | 'invitationUrl' | 'eventCategory' | 'eventTitle'>;

/** Nama acara untuk ditampilkan: "Budi & Siti" untuk pernikahan, "Ulang Tahun Raka" untuk acara lain. */
export function invitationTitle(invitation: Titled) {
  const user = invitation.invitationDataUser;
  const names = [user?.groomNickName, user?.brideNickName].map((n) => n?.trim()).filter(Boolean).join(' & ');
  const title = toCategory(invitation.eventCategory) === 'wedding' ? names : invitation.eventTitle?.trim() || names;
  return title || invitation.invitationUrl || 'Acara tanpa nama';
}

/** Nama satu bagian acara, misalnya "Akad Nikah" */
export function eventName(event: InvitationEvent) {
  return event.eventName?.trim() || { AKAD: 'Akad Nikah', RESEPSI: 'Resepsi', OTHER: 'Waktu & Tempat' }[event.eventType];
}

// Foto bawaan tema adalah foto pasangan sungguhan. Undangan sebelum tanggal ini dibuat dengan foto itu,
// jadi tampilannya dipertahankan; undangan baru tidak boleh menampilkan foto orang lain.
const SAMPLE_PHOTOS_UNTIL = Date.parse('2026-12-28T00:00:00Z');
/** ID untuk contoh tema di katalog */
export const DEMO_ID = 'preview';
/** ID untuk undangan yang belum disimpan, di halaman pilih tema */
export const DRAFT_ID = 'draft';

/** Semua yang dibutuhkan tema untuk menyesuaikan diri dengan jenis acara */
export function getInvitationView(data: AllInvitationData) {
  const category = toCategory(data.eventCategory);
  const info = CATEGORY_INFO[category];
  const isWedding = category === 'wedding';
  const user = data.invitationDataUser;
  const title = invitationTitle(data);
  return {
    isWedding,
    info,
    title,
    label: isWedding ? 'THE WEDDING OF' : 'UNDANGAN',
    initials: (isWedding ? [user.groomNickName, user.brideNickName] : [title])
      .map((name) => name?.trim().charAt(0).toUpperCase())
      .filter(Boolean) as string[],
    events: [...(data.invitationEvent || [])].sort((a, b) => a.startTime.localeCompare(b.startTime)),
    photos: (user.galleryPhotos || []).filter((p): p is string => typeof p === 'string' && p.trim() !== ''),
    /** Belum ada di database, jadi buku tamu tidak bisa dipakai */
    isSample: data.invitationId === DEMO_ID || data.invitationId === DRAFT_ID,
    samplePhotos:
      isWedding && (data.invitationId === DEMO_ID || new Date(data.createdAt).getTime() < SAMPLE_PHOTOS_UNTIL),
  };
}
export type InvitationView = ReturnType<typeof getInvitationView>;

export function hasGifts(gift?: InvitationGift) {
  return !!(gift?.address || gift?.invitationGiftBank?.length || gift?.invitationGiftWallet?.length);
}
