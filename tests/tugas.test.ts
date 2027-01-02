import { describe, expect, it } from 'vitest';
import { tugasUndangan } from '@/lib/tugas';
import type { AllInvitationData, GuestBook } from '@/types/interface';
import type { Guest } from '@/types/guest';

const KINI = Date.parse('2027-01-02T03:00:00Z');
const hari = (n: number) => new Date(KINI + n * 86400000).toISOString();
const undangan = (ubah: object = {}) => ({
  invitationId: 'a', projectName: 'Budi & Siti', invitationStatus: 'published', packageTier: 'gold', expiredAt: hari(100),
  invitationEvent: [{ eventType: 'akad', startTime: hari(29), location: 'Masjid' }], ...ubah,
}) as unknown as AllInvitationData;
const tamu = (...status: string[]) => status.map((rsvpStatus) => ({ rsvpStatus })) as unknown as Guest[];
const jenis = (...a: Parameters<typeof tugasUndangan>) => tugasUndangan(a[0], a[1], KINI).map((t) => t.id.slice(2));

describe('yang perlu dikerjakan', () => {
  it('tidak menyebut apa-apa kalau semuanya beres', () => expect(jenis(undangan(), { tamu: tamu('ATTENDING'), ucapan: [] })).toEqual([]));
  it('mengingatkan tamu yang belum menjawab dan lokasi kosong', () => {
    expect(tugasUndangan(undangan(), { tamu: tamu('PENDING', 'PENDING', 'ATTENDING') }, KINI)[0].isi).toBe('2 tamu belum menjawab.');
    expect(jenis(undangan({ invitationEvent: [{ startTime: hari(5), location: ' ' }] }))).toEqual(['lokasi']);
  });
  it('tamu yang gagal dimuat tidak dianggap kosong', () => {
    expect(jenis(undangan(), { tamu: undefined })).toEqual([]);
    expect(jenis(undangan(), { tamu: [] })).toEqual(['tamu']);
  });
  it('hanya menghitung ucapan seminggu terakhir yang berisi', () => {
    const ucapan = [{ message: 'Selamat', createdAt: hari(-1) }, { message: '', createdAt: hari(-1) }, { message: 'Lama', createdAt: hari(-30) }] as unknown as GuestBook[];
    expect(tugasUndangan(undangan(), { ucapan }, KINI).map((t) => t.isi)).toEqual(['1 ucapan masuk minggu ini.']);
  });
  it('mengingatkan perpanjangan saat hampir habis atau habis sebelum acaranya', () => {
    expect(jenis(undangan({ expiredAt: hari(10) }))).toEqual(['habis']);
    expect(jenis(undangan({ expiredAt: hari(60), invitationEvent: [{ startTime: hari(90), location: 'X' }] }))).toEqual(['habis']);
  });
  it('draf hanya disebut kalau acaranya dekat, dan acara yang lewat tidak ditagih lagi', () => {
    const draf = (n: number) => undangan({ invitationStatus: 'draft', packageTier: null, invitationEvent: [{ startTime: hari(n) }] });
    expect([jenis(draf(20)), jenis(draf(200)), jenis(draf(-3))]).toEqual([['draf'], [], []]);
    expect(jenis(undangan({ invitationEvent: [{ startTime: hari(-3) }] }), { tamu: tamu('PENDING') })).toEqual([]);
  });
});
