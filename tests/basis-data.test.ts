import { beforeAll, describe, expect, it } from 'vitest';
import type { PGlite } from '@electric-sql/pglite';
import { buatBasisData } from '../scripts/basis-data.mjs';

const AKUN = '11111111-1111-4111-8111-111111111111';
const LAMA = '22222222-2222-4222-8222-222222222222';
let db: PGlite;
const satu = async <T = string>(sql: string, isi: unknown[] = []) => Object.values((await db.query<Record<string, T>>(sql, isi)).rows[0] || {})[0];
const produk = (nama: string) => satu(`SELECT "PRODUCT_ID" FROM "PRODUCT" WHERE "PRODUCT_NAME" = $1`, [nama]);
const buat = async (nama: string) => satu(`INSERT INTO "INVITATION" ("USER_ID", "PRODUCT_ID", "INVITATION_URL") VALUES ($1, $2, gen_random_uuid()::text) RETURNING "INVITATION_ID"`, [AKUN, await produk(nama)]);
const terbitkan = (id: string, sumber = 'free') => satu(`SELECT publish_invitation($1, $2, $3, 6, '{}')`, [AKUN, id, sumber]);
const saldo = (sumber = 'free') => satu<number>(`SELECT coalesce(sum("DELTA"), 0)::int FROM "CREDIT_LEDGER" WHERE "USER_ID" = $1 AND "SOURCE" = $2`, [AKUN, sumber]);
const beli = async (jenis: string, isi: { produk?: string; undangan?: string; jumlah?: number }) => satu(
  `INSERT INTO "TRANSACTIONS" ("USER_ID", "KIND", "PRODUCT_ID", "INVITATION_ID", "QUANTITY", "ORIGINAL_AMOUNT", "FINAL_AMOUNT", "PAYMENT_STATUS", "GATEWAY_ORDER_ID")
   VALUES ($1, $2, $3, $4, $5, 1, 1, 'PENDING', gen_random_uuid()::text) RETURNING "TRANSACTION_ID"`, [AKUN, jenis, isi.produk ?? null, isi.undangan ?? null, isi.jumlah ?? null]);
const lunas = (id: string) => satu(`SELECT settle_purchase($1, 'QRIS', 'p', now())`, [id]);

// Dimulai dari keadaan sebelum studio, dengan satu undangan lama yang sudah terbit
beforeAll(async () => {
  const hasil = await buatBasisData({ sampai: '00022' });
  db = hasil.db;
  await db.query(`INSERT INTO auth.users VALUES ($1, 'uji@example.com', NULL, NULL, '{"provider":"google"}', '{"full_name":"Uji"}')`, [AKUN]);
  await db.query(`INSERT INTO "INVITATION" ("INVITATION_ID", "USER_ID", "PRODUCT_ID", "INVITATION_URL", "INVITATION_STATUS", "PACKAGE_TIER") VALUES ($1, $2, $3, 'lama', 'published', 'platinum')`, [LAMA, AKUN, await produk('Jawa')]);
  await hasil.lanjut();
  await db.query('SELECT grant_signup_credits($1, 2)', [AKUN]);
}, 60000);

describe('kredit dan lisensi', () => {
  it('undangan lama tidak berubah dan templatenya tetap dimiliki', async () => {
    expect((await db.query(`SELECT "INVITATION_STATUS" s, "PACKAGE_TIER" t, "EXPIRED_AT" e FROM "INVITATION" WHERE "INVITATION_ID" = $1`, [LAMA])).rows).toEqual([{ s: 'published', t: 'platinum', e: null }]);
    expect(await satu(`SELECT "SOURCE" FROM "TEMPLATE_LICENSE" WHERE "USER_ID" = $1 AND "PRODUCT_ID" = $2`, [AKUN, await produk('Jawa')])).toBe('legacy');
  });
  it('kredit gratis hanya sekali', async () => {
    await db.query('SELECT grant_signup_credits($1, 2)', [AKUN]);
    expect(await saldo()).toBe(2);
  });
  it('terbit memakai satu kredit, klik ulang tidak menambah', async () => {
    const id = await buat('Kosong');
    expect(await terbitkan(id)).toBe('ok');
    expect(await terbitkan(id)).toBe('already_published');
    expect(await saldo()).toBe(1);
    expect(await satu(`SELECT "PACKAGE_TIER" FROM "INVITATION" WHERE "INVITATION_ID" = $1`, [id])).toBe('silver');
  });
  it('template terkunci tidak bisa terbit dan kreditnya utuh', async () => {
    expect(await terbitkan(await buat('Bali'))).toBe('template_locked');
    expect(await saldo()).toBe(1);
  });
  it('membeli satu template tidak membuka template lain di tingkat yang sama', async () => {
    const trx = await beli('template', { produk: await produk('Bali') });
    expect([await lunas(trx), await lunas(trx)]).toEqual(['ok', 'ok']);
    expect(await terbitkan(await buat('Minang'))).toBe('template_locked');
    expect(await terbitkan(await buat('Bali'))).toBe('ok');
    expect(await terbitkan(await buat('Kosong'))).toBe('no_credit');
    expect(await saldo()).toBe(0);
  });
  it('webhook kredit yang berulang hanya menambah sekali', async () => {
    const trx = await beli('credit', { jumlah: 5 });
    await lunas(trx);
    await lunas(trx);
    expect(await saldo('paid')).toBe(5);
    const id = await buat('Kertas Pagi');
    expect(await terbitkan(id, 'paid')).toBe('ok');
    expect(await satu(`SELECT "PACKAGE_TIER" FROM "INVITATION" WHERE "INVITATION_ID" = $1`, [id])).toBe('gold');
  });
  it('perpanjangan menghidupkan yang kedaluwarsa tanpa memakai kredit', async () => {
    const id = await buat('Kosong');
    await terbitkan(id, 'paid');
    await db.query(`UPDATE "INVITATION" SET "EXPIRED_AT" = now() - interval '9 days' WHERE "INVITATION_ID" = $1`, [id]);
    const sebelum = await saldo('paid');
    await lunas(await beli('renewal', { undangan: id, jumlah: 6 }));
    expect(await satu(`SELECT "EXPIRED_AT" > now() + interval '5 months' FROM "INVITATION" WHERE "INVITATION_ID" = $1`, [id])).toBe(true);
    expect(await saldo('paid')).toBe(sebelum);
  });
  it('foto yang dipakai salinan terbit tidak dianggap bebas', async () => {
    const id = await buat('Kosong');
    await db.query(`INSERT INTO "INVITATION_DOCUMENT" ("INVITATION_ID", "PUBLISHED") VALUES ($1, '{"foto":"/foto/media/abc.webp"}')`, [id]);
    expect([await satu(`SELECT media_in_use('media/abc.webp')`), await satu(`SELECT media_in_use('media/lain.webp')`)]).toEqual([true, false]);
  });
  it('kunci publik hanya bisa membaca daftar template', async () => {
    const boleh = await db.query<{ n: string }>(`SELECT table_name || ':' || privilege_type n FROM information_schema.role_table_grants WHERE grantee IN ('anon', 'authenticated') GROUP BY 1`);
    expect(boleh.rows.map((r) => r.n)).toEqual(['PRODUCT:SELECT']);
    expect(await satu(`SELECT has_function_privilege('anon', 'publish_invitation(uuid, uuid, text, integer, jsonb)', 'EXECUTE')`)).toBe(false);
  });
});
