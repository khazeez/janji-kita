-- JanjiKita sebagai studio undangan: desain bebas, lisensi template, kredit terbit, dan pustaka foto.
-- Hanya menambah. Undangan dan transaksi lama tetap memakai haknya yang lama.

ALTER TABLE public."INVITATION" ADD COLUMN IF NOT EXISTS "PROJECT_NAME" text;

-- DRAFT: desain kanvas bebas (NULL untuk tema lama). PUBLISHED: salinan isi yang dilihat tamu (NULL = tamu melihat isi terkini, seperti undangan lama).
CREATE TABLE IF NOT EXISTS public."INVITATION_DOCUMENT" (
  "INVITATION_ID" uuid PRIMARY KEY,
  "DRAFT" jsonb,
  "PUBLISHED" jsonb,
  "REVISION" integer NOT NULL DEFAULT 1,
  "UPDATED_AT" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "INVITATION_DOCUMENT_INVITATION_ID_fkey" FOREIGN KEY ("INVITATION_ID") REFERENCES public."INVITATION" ("INVITATION_ID") ON DELETE CASCADE
);

-- Template tertentu yang boleh dipakai akun ini. Tingkat aset dihitung dari sini, tidak disimpan terpisah.
CREATE TABLE IF NOT EXISTS public."TEMPLATE_LICENSE" (
  "LICENSE_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "USER_ID" uuid NOT NULL REFERENCES public."PROFILE" ("USER_ID") ON DELETE CASCADE,
  "PRODUCT_ID" uuid NOT NULL,
  "LICENSE_TYPE" text NOT NULL DEFAULT 'personal' CHECK ("LICENSE_TYPE" IN ('personal', 'commercial')),
  "SOURCE" text NOT NULL CHECK ("SOURCE" IN ('purchase', 'legacy', 'bonus')),
  "TRANSACTION_ID" uuid,
  "CREATED_AT" timestamptz NOT NULL DEFAULT now(),
  "EXPIRED_AT" timestamptz,
  "REVOKED_AT" timestamptz,
  CONSTRAINT "TEMPLATE_LICENSE_PRODUCT_ID_fkey" FOREIGN KEY ("PRODUCT_ID") REFERENCES public."PRODUCT" ("PRODUCT_ID") ON DELETE RESTRICT,
  CONSTRAINT "TEMPLATE_LICENSE_unique" UNIQUE ("USER_ID", "PRODUCT_ID", "LICENSE_TYPE")
);

-- Buku kredit: hanya ditambah, tidak pernah diubah. Saldo = jumlah DELTA. ENTRY_KEY mencegah satu kejadian tercatat dua kali.
CREATE TABLE IF NOT EXISTS public."CREDIT_LEDGER" (
  "ENTRY_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "USER_ID" uuid NOT NULL REFERENCES public."PROFILE" ("USER_ID") ON DELETE CASCADE,
  "DELTA" integer NOT NULL CHECK ("DELTA" <> 0),
  "SOURCE" text NOT NULL CHECK ("SOURCE" IN ('free', 'paid')),
  "REASON" text NOT NULL CHECK ("REASON" IN ('signup', 'purchase', 'publish', 'bonus', 'refund')),
  "INVITATION_ID" uuid,
  "TRANSACTION_ID" uuid,
  "ENTRY_KEY" text NOT NULL UNIQUE,
  "CREATED_AT" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "IDX_CREDIT_LEDGER_USER_ID" ON public."CREDIT_LEDGER" ("USER_ID", "CREATED_AT" DESC);

-- Foto milik akun, bisa dipakai di semua desainnya
CREATE TABLE IF NOT EXISTS public."USER_MEDIA" (
  "MEDIA_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "USER_ID" uuid NOT NULL REFERENCES public."PROFILE" ("USER_ID") ON DELETE CASCADE,
  "FILE_NAME" text NOT NULL,
  "WIDTH" integer NOT NULL CHECK ("WIDTH" > 0),
  "HEIGHT" integer NOT NULL CHECK ("HEIGHT" > 0),
  "FILE_SIZE" integer NOT NULL CHECK ("FILE_SIZE" > 0),
  "CREATED_AT" timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS "IDX_USER_MEDIA_USER_ID" ON public."USER_MEDIA" ("USER_ID", "CREATED_AT" DESC);

-- Paket kredit dan perpanjangan. PRICE kosong = belum dijual.
CREATE TABLE IF NOT EXISTS public."SHOP_ITEM" (
  "ITEM_ID" text PRIMARY KEY,
  "KIND" text NOT NULL CHECK ("KIND" IN ('credit', 'renewal')),
  "QUANTITY" integer NOT NULL CHECK ("QUANTITY" > 0),
  "PRICE" bigint CHECK ("PRICE" > 0),
  "IS_ACTIVE" boolean NOT NULL DEFAULT true
);
COMMENT ON COLUMN public."SHOP_ITEM"."QUANTITY" IS 'credit: jumlah kredit. renewal: jumlah bulan.';
INSERT INTO public."SHOP_ITEM" ("ITEM_ID", "KIND", "QUANTITY") VALUES
  ('kredit-1', 'credit', 1), ('kredit-5', 'credit', 5), ('kredit-10', 'credit', 10), ('kredit-25', 'credit', 25), ('perpanjang-6', 'renewal', 6)
ON CONFLICT DO NOTHING;

-- Transaksi lama semuanya 'package'. Beli kredit tidak punya undangan maupun template.
ALTER TABLE public."TRANSACTIONS" ADD COLUMN IF NOT EXISTS "KIND" text NOT NULL DEFAULT 'package';
ALTER TABLE public."TRANSACTIONS" ADD COLUMN IF NOT EXISTS "ITEM_ID" text;
ALTER TABLE public."TRANSACTIONS" ADD COLUMN IF NOT EXISTS "QUANTITY" integer;
ALTER TABLE public."TRANSACTIONS" ALTER COLUMN "INVITATION_ID" DROP NOT NULL;
ALTER TABLE public."TRANSACTIONS" ALTER COLUMN "PRODUCT_ID" DROP NOT NULL;
ALTER TABLE public."TRANSACTIONS" DROP CONSTRAINT IF EXISTS "TRANSACTIONS_KIND_check";
ALTER TABLE public."TRANSACTIONS" ADD CONSTRAINT "TRANSACTIONS_KIND_check" CHECK (CASE "KIND"
  WHEN 'package' THEN "INVITATION_ID" IS NOT NULL AND "PRODUCT_ID" IS NOT NULL
  WHEN 'template' THEN "PRODUCT_ID" IS NOT NULL
  WHEN 'credit' THEN "QUANTITY" > 0
  WHEN 'renewal' THEN "INVITATION_ID" IS NOT NULL AND "QUANTITY" > 0
  ELSE false END);

ALTER TABLE public."INVITATION_DOCUMENT" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."TEMPLATE_LICENSE" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."CREDIT_LEDGER" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."USER_MEDIA" ENABLE ROW LEVEL SECURITY;
ALTER TABLE public."SHOP_ITEM" ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public."INVITATION_DOCUMENT", public."TEMPLATE_LICENSE", public."CREDIT_LEDGER", public."USER_MEDIA", public."SHOP_ITEM" FROM anon, authenticated;

/* Kredit gratis, sekali untuk tiap akun */
CREATE OR REPLACE FUNCTION public.grant_signup_credits(p_user uuid, p_amount integer) RETURNS void
LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$
  INSERT INTO public."CREDIT_LEDGER" ("USER_ID", "DELTA", "SOURCE", "REASON", "ENTRY_KEY")
  SELECT p_user, p_amount, 'free', 'signup', 'signup:' || p_user WHERE p_amount > 0
  ON CONFLICT ("ENTRY_KEY") DO NOTHING;
$$;

/* Menerbitkan undangan baru dengan satu kredit. Semua berhasil, atau tidak ada yang berubah. Dipanggil dua kali pun hanya memakai satu kredit. */
CREATE OR REPLACE FUNCTION public.publish_invitation(p_user uuid, p_invitation uuid, p_source text, p_months integer, p_snapshot jsonb) RETURNS text
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE
  v_invitation public."INVITATION";
  v_tier text;
BEGIN
  -- Satu akun diproses bergantian, supaya kredit terakhir tidak terpakai dua kali
  PERFORM 1 FROM public."PROFILE" WHERE "USER_ID" = p_user FOR UPDATE;
  SELECT * INTO v_invitation FROM public."INVITATION" WHERE "INVITATION_ID" = p_invitation AND "USER_ID" = p_user AND NOT "IS_DELETED" FOR UPDATE;
  IF NOT FOUND THEN RETURN 'not_found'; END IF;
  IF v_invitation."INVITATION_STATUS" <> 'draft' THEN RETURN 'already_published'; END IF;

  SELECT "TIER" INTO v_tier FROM public."PRODUCT" WHERE "PRODUCT_ID" = v_invitation."PRODUCT_ID";
  IF v_tier <> 'bronze' AND NOT EXISTS (
    SELECT 1 FROM public."TEMPLATE_LICENSE" WHERE "USER_ID" = p_user AND "PRODUCT_ID" = v_invitation."PRODUCT_ID"
      AND "REVOKED_AT" IS NULL AND ("EXPIRED_AT" IS NULL OR "EXPIRED_AT" > now())
  ) THEN RETURN 'template_locked'; END IF;

  IF (SELECT coalesce(sum("DELTA"), 0) FROM public."CREDIT_LEDGER" WHERE "USER_ID" = p_user AND "SOURCE" = p_source) < 1 THEN RETURN 'no_credit'; END IF;
  INSERT INTO public."CREDIT_LEDGER" ("USER_ID", "DELTA", "SOURCE", "REASON", "INVITATION_ID", "ENTRY_KEY")
  VALUES (p_user, -1, p_source, 'publish', p_invitation, 'publish:' || p_invitation);

  INSERT INTO public."INVITATION_DOCUMENT" ("INVITATION_ID", "PUBLISHED") VALUES (p_invitation, p_snapshot)
  ON CONFLICT ("INVITATION_ID") DO UPDATE SET "PUBLISHED" = excluded."PUBLISHED";
  -- PACKAGE_TIER menentukan fitur tamu: silver untuk kredit gratis, gold untuk kredit berbayar
  UPDATE public."INVITATION" SET "INVITATION_STATUS" = 'published', "PUBLISHED_AT" = now(),
    "EXPIRED_AT" = now() + make_interval(months => p_months), "PACKAGE_TIER" = CASE p_source WHEN 'free' THEN 'silver' ELSE 'gold' END
  WHERE "INVITATION_ID" = p_invitation;
  RETURN 'ok';
END $$;

/* Mencatat pembayaran template, kredit, atau perpanjangan. Kiriman webhook yang berulang tidak menambah apa pun. */
CREATE OR REPLACE FUNCTION public.settle_purchase(p_transaction uuid, p_method text, p_payment_id text, p_paid_at timestamptz) RETURNS text
LANGUAGE plpgsql SECURITY INVOKER SET search_path = '' AS $$
DECLARE trx public."TRANSACTIONS";
BEGIN
  SELECT * INTO trx FROM public."TRANSACTIONS" WHERE "TRANSACTION_ID" = p_transaction FOR UPDATE;
  IF NOT FOUND THEN RETURN 'not_found'; END IF;
  IF trx."PAYMENT_STATUS" = 'PAID' THEN RETURN 'ok'; END IF;
  IF trx."KIND" = 'template' THEN
    INSERT INTO public."TEMPLATE_LICENSE" ("USER_ID", "PRODUCT_ID", "SOURCE", "TRANSACTION_ID") VALUES (trx."USER_ID", trx."PRODUCT_ID", 'purchase', p_transaction)
    ON CONFLICT ("USER_ID", "PRODUCT_ID", "LICENSE_TYPE") DO UPDATE SET "REVOKED_AT" = NULL, "EXPIRED_AT" = NULL, "SOURCE" = 'purchase', "TRANSACTION_ID" = p_transaction;
  ELSIF trx."KIND" = 'credit' THEN
    INSERT INTO public."CREDIT_LEDGER" ("USER_ID", "DELTA", "SOURCE", "REASON", "TRANSACTION_ID", "ENTRY_KEY")
    VALUES (trx."USER_ID", trx."QUANTITY", 'paid', 'purchase', p_transaction, 'purchase:' || p_transaction);
  ELSIF trx."KIND" = 'renewal' THEN
    -- EXPIRED_AT kosong berarti aktif selamanya, jadi dibiarkan
    UPDATE public."INVITATION" SET "EXPIRED_AT" = greatest("EXPIRED_AT", now()) + make_interval(months => trx."QUANTITY"), "INVITATION_STATUS" = 'published'
    WHERE "INVITATION_ID" = trx."INVITATION_ID" AND "EXPIRED_AT" IS NOT NULL;
  ELSE RETURN 'unknown_kind'; END IF;
  UPDATE public."TRANSACTIONS" SET "PAYMENT_STATUS" = 'PAID', "PAYMENT_METHOD" = p_method, "GATEWAY_TRANSACTION_ID" = p_payment_id,
    "PAID_AT" = coalesce(p_paid_at, now()), "EXPIRED_AT" = NULL, "UPDATED_AT" = now() WHERE "TRANSACTION_ID" = p_transaction;
  RETURN 'ok';
END $$;

/* Apakah berkas ini masih dipakai desain mana pun, termasuk salinan yang sedang terbit */
CREATE OR REPLACE FUNCTION public.media_in_use(p_key text) RETURNS boolean
LANGUAGE sql STABLE SECURITY INVOKER SET search_path = '' AS $$
  SELECT EXISTS (SELECT 1 FROM public."INVITATION_DATA_USER" d WHERE position(p_key IN to_jsonb(d)::text) > 0)
      OR EXISTS (SELECT 1 FROM public."INVITATION_DOCUMENT" d WHERE position(p_key IN to_jsonb(d)::text) > 0);
$$;

REVOKE EXECUTE ON FUNCTION public.grant_signup_credits(uuid, integer), public.publish_invitation(uuid, uuid, text, integer, jsonb),
  public.settle_purchase(uuid, text, text, timestamptz), public.media_in_use(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.grant_signup_credits(uuid, integer), public.publish_invitation(uuid, uuid, text, integer, jsonb),
  public.settle_purchase(uuid, text, text, timestamptz), public.media_in_use(text) TO service_role;

-- Yang sudah pernah terbit atau dibayar tetap memiliki templatenya
INSERT INTO public."TEMPLATE_LICENSE" ("USER_ID", "PRODUCT_ID", "SOURCE")
SELECT "USER_ID", "PRODUCT_ID", 'legacy' FROM public."INVITATION" WHERE "INVITATION_STATUS" <> 'draft'
UNION
SELECT t."USER_ID", t."PRODUCT_ID", 'legacy' FROM public."TRANSACTIONS" t
  JOIN public."PROFILE" u ON u."USER_ID" = t."USER_ID" JOIN public."PRODUCT" p ON p."PRODUCT_ID" = t."PRODUCT_ID"
  WHERE t."PAYMENT_STATUS" = 'PAID' AND t."KIND" = 'package'
ON CONFLICT DO NOTHING;

-- Kanvas kosong tidak tampil di katalog. Dua template gratis disusun dari elemen bebas (src/lib/templat).
INSERT INTO public."PRODUCT" ("PRODUCT_NAME", "COVER_IMAGE", "SEGMENTATION", "TIER", "PRODUCT_TYPE", "DESCRIPTION", "IS_NEW", "IS_ACTIVE", "BASE_PRICE_NO_PHOTO", "PROMO_PRICE_NO_PHOTO")
SELECT v.nama, v.sampul, v.segmen, 'bronze', 'web', v.ket, true, v.aktif, 0, 0
FROM (VALUES
  ('Kosong', '/images/tema/kosong.webp', 'minimalis', 'Kanvas kosong.', false),
  ('Kertas Pagi', '/images/tema/kertas-pagi.webp', 'minimalis', 'Foto berbingkai lengkung di atas kertas gading. Tenang dan rapi.', true),
  ('Taman Sore', '/images/tema/taman-sore.webp', 'elegant', 'Hijau sage dan bunga putih, dengan foto bulat di tengahnya.', true)
) AS v(nama, sampul, segmen, ket, aktif)
WHERE NOT EXISTS (SELECT 1 FROM public."PRODUCT" p WHERE p."PRODUCT_NAME" = v.nama);

-- Dua tema ini tidak lagi ditawarkan. Barisnya tetap ada supaya undangan lama, kalau ada, masih bisa dibuka.
UPDATE public."PRODUCT" SET "IS_ACTIVE" = false WHERE "PRODUCT_NAME" IN ('Lorong', 'Pecel Lele');
