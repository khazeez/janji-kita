import { createHmac } from 'node:crypto';

const MINUTE = 60000;
export const LIMIT_WINDOW = 10 * MINUTE;
/** Longgar, karena satu Wi-Fi bisa dipakai banyak tamu sekaligus */
const PER_SENDER = 60;
const PER_INVITATION = 150;

/** Pengenal pengirim yang berganti tiap hari dan tidak bisa dibalik menjadi alamat IP */
export function senderHash(ip: string, secret: string, now = new Date()) {
  return createHmac('sha256', secret).update(`${now.toISOString().slice(0, 10)}|${ip}`).digest('hex').slice(0, 32);
}

export interface RecentEntry { SENDER_HASH: string | null }

/** `recent`: jawaban di undangan yang sama selama LIMIT_WINDOW terakhir */
export function isTooMany(recent: RecentEntry[], sender: string) {
  return recent.length >= PER_INVITATION || recent.filter((r) => r.SENDER_HASH === sender).length >= PER_SENDER;
}
export const RECENT_LIMIT = PER_INVITATION;
