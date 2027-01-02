import { describe, expect, it } from 'vitest';
import { formatEventTime, fromWibInput, toWibInput } from '@/lib/eventTime';
import { isTooMany, senderHash } from '@/lib/guestBookLimit';
import { invitationState } from '@/lib/invitationState';
import { activeTier, PACKAGES } from '@/lib/packages';
import { safeNext } from '@/lib/safeNext';
import { slugify, slugProblem } from '@/lib/slug';

const day = (n: number) => new Date(Date.now() + n * 86400000).toISOString();

describe('masa aktif', () => {
  it('draf belum aktif, walau punya kelas', () => {
    expect(invitationState({ invitationStatus: 'draft', packageTier: 'gold' })).toBe('draft');
  });
  it('tanpa tanggal habis berarti tetap aktif, juga untuk undangan lama', () => {
    expect(invitationState({ invitationStatus: 'published', packageTier: 'platinum', expiredAt: null })).toBe('active');
    expect(invitationState({ invitationStatus: 'published', expiredAt: null })).toBe('active');
  });
  it('lewat tanggal habis berarti kedaluwarsa', () => {
    expect(invitationState({ invitationStatus: 'published', packageTier: 'gold', expiredAt: day(-1) })).toBe('expired');
    expect(invitationState({ invitationStatus: 'expired', packageTier: 'gold' })).toBe('expired');
    expect(activeTier({ invitationStatus: 'published', packageTier: 'gold', expiredAt: day(1) })).toBe('gold');
  });
  it('kredit gratis dibatasi, kredit berbayar tidak', () => {
    expect(PACKAGES.silver).toMatchObject({ maxGuests: 100, hasCheckin: false });
    for (const tier of ['gold', 'platinum'] as const) expect(PACKAGES[tier]).toMatchObject({ maxGuests: null, hasCheckin: true });
  });
});

describe('batas kirim ucapan', () => {
  const entries = (n: number, sender: string) => Array.from({ length: n }, () => ({ SENDER_HASH: sender }));
  it('menahan satu pengirim tanpa menahan tamu lain', () => {
    expect(isTooMany(entries(59, 'a'), 'a')).toBe(false);
    const recent = entries(60, 'a');
    expect(isTooMany(recent, 'a')).toBe(true);
    expect(isTooMany(recent, 'b')).toBe(false);
  });
  it('menahan banjir dari banyak pengirim', () => {
    expect(isTooMany(Array.from({ length: 150 }, (_, i) => ({ SENDER_HASH: String(i) })), 'baru')).toBe(true);
  });
  it('tidak menyimpan alamat IP dan berganti tiap hari', () => {
    const [a, b] = ['2027-01-01', '2027-01-02'].map((d) => senderHash('10.0.0.1', 'kunci', new Date(d)));
    expect(a).toMatch(/^[0-9a-f]{32}$/);
    expect(a).not.toBe(b);
  });
});

describe('waktu acara', () => {
  it('selalu WIB', () => {
    expect(fromWibInput('2027-02-01T10:00')).toBe('2027-02-01T03:00:00.000Z');
    expect(toWibInput('2027-02-01T03:00:00.000Z')).toBe('2027-02-01T10:00');
    expect(fromWibInput('besok')).toBe('');
  });
  it('jam selesai yang sama dianggap belum ditentukan', () => {
    const at = '2027-02-01T03:00:00.000Z';
    expect(formatEventTime(at, at)).toContain('selesai');
  });
});

describe('link', () => {
  it('membersihkan nama menjadi link', () => {
    expect(slugify('  Budi & Siti! ')).toBe('budi-siti');
    expect(slugProblem('budi-siti')).toBeNull();
    expect(slugProblem('dashboard')).toBeTruthy();
  });
  it('tujuan setelah login tidak bisa keluar dari situs', () => {
    for (const bad of ['//jahat.com', 'https://jahat.com', '/\\jahat.com', null]) expect(safeNext(bad)).toBe('/dashboard');
    expect(safeNext('/dashboard/guests?inv=1')).toBe('/dashboard/guests?inv=1');
  });
});
