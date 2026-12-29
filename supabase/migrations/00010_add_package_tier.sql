-- Kelas yang dibeli: silver = Santai, gold = Seru, platinum = Spesial (lihat src/lib/packages.ts).
-- INVITATION kosong = belum dibayar. TRANSACTIONS kosong = tagihan sebelum ada kelas.
ALTER TABLE public."INVITATION" ADD COLUMN IF NOT EXISTS "PACKAGE_TIER" text
  CONSTRAINT "INVITATION_PACKAGE_TIER_check" CHECK ("PACKAGE_TIER" IN ('silver', 'gold', 'platinum'));
ALTER TABLE public."TRANSACTIONS" ADD COLUMN IF NOT EXISTS "PACKAGE_TIER" text
  CONSTRAINT "TRANSACTIONS_PACKAGE_TIER_check" CHECK ("PACKAGE_TIER" IN ('silver', 'gold', 'platinum'));

-- Undangan yang sudah aktif sebelum ada kelas tetap mendapat semuanya; masa aktifnya tidak berubah.
UPDATE public."INVITATION" SET "PACKAGE_TIER" = 'platinum'
WHERE "INVITATION_STATUS" = 'published' AND "PACKAGE_TIER" IS NULL AND "EXPIRED_AT" IS NOT NULL;
UPDATE public."INVITATION" SET "PACKAGE_TIER" = 'gold'
WHERE "INVITATION_STATUS" = 'published' AND "PACKAGE_TIER" IS NULL;

-- Undangan hanya ditulis lewat API server. Tanpa ini, akun yang login bisa membuat undangan berstatus aktif tanpa membayar.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public."INVITATION" FROM anon, authenticated;
