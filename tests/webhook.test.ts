import { createHmac } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { verifyWebhook } from '@/lib/sumopod';

const key = Buffer.from('rahasia-uji').toString('base64');
const sign = (body: string, at: string) => `v1,${createHmac('sha256', Buffer.from(key, 'base64')).update(`id.${at}.${body}`).digest('base64')}`;
const headers = (signature: string, at: string) => new Headers({ 'svix-id': 'id', 'svix-timestamp': at, 'svix-signature': signature });

describe('tanda tangan webhook pembayaran', () => {
  beforeAll(() => { process.env.SUMOPOD_WEBHOOK_SECRET = `whsec_${key}`; });
  const now = () => String(Math.floor(Date.now() / 1000));
  it('menerima yang asli, menolak yang diubah atau basi', () => {
    const at = now();
    expect(verifyWebhook(headers(sign('{}', at), at), '{}')).toBe(true);
    expect(verifyWebhook(headers(sign('{}', at), at), '{"amount":1}')).toBe(false);
    const old = String(Number(at) - 3600);
    expect(verifyWebhook(headers(sign('{}', old), old), '{}')).toBe(false);
  });
});
