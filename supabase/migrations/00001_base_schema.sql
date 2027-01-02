-- Tabel awal, disalin dari database asli supaya bisa dibangun ulang dari nol. Di database asli semuanya sudah ada: jangan dijalankan di sana.
CREATE TABLE IF NOT EXISTS public."PROFILE" (
  "USER_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "EMAIL" text NOT NULL UNIQUE,
  "PHONE_NUMBER" text UNIQUE,
  "FULL_NAME" text NOT NULL,
  "IS_ACTIVE" boolean NOT NULL DEFAULT true,
  "LOGIN_METHOD" text NOT NULL CHECK ("LOGIN_METHOD" IN ('email', 'google')),
  "CREATED_AT" timestamptz NOT NULL DEFAULT now(),
  "UPDATED_AT" timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public."USER_CREDENTIAL" (
  "CREDENTIAL_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "USER_ID" uuid NOT NULL UNIQUE REFERENCES public."PROFILE" ("USER_ID") ON DELETE CASCADE,
  "PASSWORD_HASH" text,
  "FAILED_LOGIN_ATTEMPTS" integer NOT NULL DEFAULT 0,
  "LOCKED_UNTIL" timestamptz,
  "CREATED_AT" timestamptz NOT NULL DEFAULT now(),
  "UPDATED_AT" timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public."CREDENTIAL_RESET" (
  "RESET_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "USER_ID" uuid NOT NULL REFERENCES public."PROFILE" ("USER_ID") ON DELETE CASCADE,
  "TOKEN" text NOT NULL UNIQUE,
  "REQUESTED_AT" timestamptz NOT NULL DEFAULT now(),
  "USED_AT" timestamptz,
  "IP_ADDRESS" inet,
  "USER_AGENT" text,
  "EXPIRES_AT" timestamptz NOT NULL DEFAULT (now() + interval '1 hour')
);
CREATE TABLE IF NOT EXISTS public."PRODUCT" (
  "PRODUCT_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "PRODUCT_NAME" text NOT NULL,
  "COVER_IMAGE" text NOT NULL,
  "SEGMENTATION" text NOT NULL CHECK ("SEGMENTATION" IN ('adat', 'modern', 'klasik', 'rustic', 'minimalis', 'elegant')),
  "TIER" text NOT NULL CHECK ("TIER" IN ('bronze', 'silver', 'gold', 'platinum')),
  "BASE_PRICE_NO_PHOTO" numeric(12,2) NOT NULL,
  "BASE_PRICE_WITH_PHOTO" numeric(12,2),
  "PROMO_PRICE_NO_PHOTO" numeric(12,2) NOT NULL,
  "PROMO_PRICE_WITH_PHOTO" numeric(12,2),
  "FEATURES" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "IS_PROMO" boolean NOT NULL DEFAULT false,
  "IS_NEW" boolean NOT NULL DEFAULT false,
  "IS_ACTIVE" boolean NOT NULL DEFAULT true,
  "IS_DELETED" boolean NOT NULL DEFAULT false,
  "CREATED_AT" timestamptz NOT NULL DEFAULT now(),
  "UPDATED_AT" timestamptz NOT NULL DEFAULT now(),
  "DELETED_AT" timestamptz,
  "PRODUCT_TYPE" text,
  "DESCRIPTION" text
);
CREATE TABLE IF NOT EXISTS public."PROMO" (
  "PROMO_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "PROMO_CODE" text NOT NULL UNIQUE,
  "PROMO_NAME" text NOT NULL,
  "PROMO_TYPE" text NOT NULL CHECK ("PROMO_TYPE" IN ('percentage', 'fixed_amount', 'free_shipping')),
  "DISCOUNT_VALUE" numeric(12,2) NOT NULL,
  "MAX_DISCOUNT_AMOUNT" numeric(12,2),
  "MIN_PURCHASE_AMOUNT" numeric(12,2) DEFAULT 0,
  "IS_ACTIVE" boolean NOT NULL DEFAULT true,
  "USAGE_LIMIT" integer,
  "USED_COUNT" integer NOT NULL DEFAULT 0,
  "VALID_FROM" timestamptz NOT NULL,
  "VALID_UNTIL" timestamptz NOT NULL,
  "IS_DELETED" boolean NOT NULL DEFAULT false,
  "CREATED_AT" timestamptz NOT NULL DEFAULT now(),
  "UPDATED_AT" timestamptz NOT NULL DEFAULT now(),
  "DELETED_AT" timestamptz
);
CREATE TABLE IF NOT EXISTS public."INVITATION" (
  "INVITATION_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "USER_ID" uuid NOT NULL,
  "PRODUCT_ID" uuid NOT NULL,
  "INVITATION_URL" text NOT NULL UNIQUE,
  "INVITATION_STATUS" text NOT NULL DEFAULT 'draft' CHECK ("INVITATION_STATUS" IN ('draft', 'in_progress', 'completed', 'published', 'expired')),
  "PUBLISHED_AT" timestamptz,
  "EXPIRED_AT" timestamptz,
  "VIEW_COUNT" integer NOT NULL DEFAULT 0,
  "IS_DELETED" boolean NOT NULL DEFAULT false,
  "CREATED_AT" timestamptz NOT NULL DEFAULT now(),
  "UPDATED_AT" timestamptz NOT NULL DEFAULT now(),
  "DELETED_AT" timestamptz,
  CONSTRAINT "INVITATION_USER_ID_fkey" FOREIGN KEY ("USER_ID") REFERENCES public."PROFILE" ("USER_ID") ON DELETE CASCADE,
  CONSTRAINT "INVITATION_PRODUCT_ID_fkey" FOREIGN KEY ("PRODUCT_ID") REFERENCES public."PRODUCT" ("PRODUCT_ID") ON DELETE RESTRICT
);
CREATE TABLE IF NOT EXISTS public."INVITATION_DATA_USER" (
  "DATA_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "INVITATION_ID" uuid NOT NULL UNIQUE,
  "GROOM_FULL_NAME" text NOT NULL,
  "GROOM_NICK_NAME" text NOT NULL,
  "GROOM_PARENT_NAME" text,
  "GROOM_INSTAGRAM" text,
  "GROOM_PHOTO_URL" text,
  "BRIDE_FULL_NAME" text NOT NULL,
  "BRIDE_NICK_NAME" text NOT NULL,
  "BRIDE_PARENT_NAME" text,
  "BRIDE_INSTAGRAM" text,
  "BRIDE_PHOTO_URL" text,
  "GALLERY_PHOTOS" jsonb DEFAULT '[]'::jsonb,
  "LOVE_STORY" jsonb DEFAULT '[]'::jsonb,
  "IS_DELETED" boolean NOT NULL DEFAULT false,
  "CREATED_AT" timestamptz NOT NULL DEFAULT now(),
  "UPDATED_AT" timestamptz NOT NULL DEFAULT now(),
  "DELETED_AT" timestamptz,
  CONSTRAINT "INVITATION_DATA_USER_INVITATION_ID_fkey" FOREIGN KEY ("INVITATION_ID") REFERENCES public."INVITATION" ("INVITATION_ID") ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS public."INVITATION_EVENT" (
  "EVENT_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "INVITATION_ID" uuid NOT NULL,
  "EVENT_TYPE" text NOT NULL CHECK ("EVENT_TYPE" IN ('AKAD', 'RESEPSI', 'OTHER')),
  "LOCATION" text NOT NULL,
  "LOCATION_DETAIL" text NOT NULL,
  "MAPS_URL" text NOT NULL,
  "START_TIME" timestamptz NOT NULL,
  "END_TIME" timestamptz NOT NULL,
  "CREATED_AT" timestamptz NOT NULL DEFAULT now(),
  "UPDATED_AT" timestamptz NOT NULL DEFAULT now(),
  "EVENT_NAME" text,
  CONSTRAINT "INVITATION_EVENT_INVITATION_ID_fkey" FOREIGN KEY ("INVITATION_ID") REFERENCES public."INVITATION" ("INVITATION_ID") ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS public."INVITATION_GIFT" (
  "GIFT_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "INVITATION_ID" uuid NOT NULL UNIQUE,
  "ADDRESS" text NOT NULL,
  "CREATED_AT" timestamptz NOT NULL DEFAULT now(),
  "UPDATED_AT" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "INVITATION_GIFT_INVITATION_ID_fkey" FOREIGN KEY ("INVITATION_ID") REFERENCES public."INVITATION" ("INVITATION_ID") ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS public."INVITATION_GIFT_BANK" (
  "GIFT_BANK_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "GIFT_ID" uuid NOT NULL,
  "ACCOUNT" jsonb NOT NULL DEFAULT '[]'::jsonb,
  "OWNER" text NOT NULL DEFAULT 'UNIDENTIFY' CHECK ("OWNER" IN ('BRIDE', 'GROOM')),
  "CREATED_AT" timestamptz NOT NULL DEFAULT now(),
  "UPDATED_AT" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "INVITATION_GIFT_BANK_GIFT_ID_fkey" FOREIGN KEY ("GIFT_ID") REFERENCES public."INVITATION_GIFT" ("GIFT_ID") ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS public."INVITATION_GIFT_WALLET" (
  "GIFT_WALLET_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "GIFT_ID" uuid NOT NULL,
  "ADDRESS" jsonb DEFAULT '[]'::jsonb,
  "OWNER" text NOT NULL DEFAULT 'UNIDENTIFY' CHECK ("OWNER" IN ('BRIDE', 'GROOM')),
  "CREATED_AT" timestamptz NOT NULL DEFAULT now(),
  "UPDATED_AT" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "INVITATION_GIFT_WALLET_GIFT_ID_fkey" FOREIGN KEY ("GIFT_ID") REFERENCES public."INVITATION_GIFT" ("GIFT_ID") ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS public."GUEST_BOOK" (
  "GUEST_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "INVITATION_ID" uuid NOT NULL,
  "GUEST_NAME" text NOT NULL,
  "ATTENDANCE_STATUS" text NOT NULL CHECK ("ATTENDANCE_STATUS" IN ('ATTENDING', 'NOT_ATTENDING', 'MAYBE')),
  "GUEST_COUNT" integer NOT NULL DEFAULT 1,
  "MESSAGE" text,
  "IP_ADDRESS" inet,
  "CREATED_AT" timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT "GUEST_BOOK_INVITATION_ID_fkey" FOREIGN KEY ("INVITATION_ID") REFERENCES public."INVITATION" ("INVITATION_ID") ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS public."AUDIT_LOG" (
  "LOG_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "USER_ID" uuid REFERENCES public."PROFILE" ("USER_ID") ON DELETE SET NULL,
  "TABLE_NAME" text NOT NULL,
  "RECORD_ID" uuid NOT NULL,
  "ACTION" text NOT NULL CHECK ("ACTION" IN ('CREATE', 'UPDATE', 'DELETE')),
  "OLD_DATA" jsonb,
  "NEW_DATA" jsonb,
  "IP_ADDRESS" inet,
  "USER_AGENT" text,
  "CREATED_AT" timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public."TRANSACTIONS" (
  "TRANSACTION_ID" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  "USER_ID" uuid NOT NULL,
  "INVITATION_ID" uuid NOT NULL,
  "PRODUCT_ID" uuid NOT NULL,
  "PROMO_ID" uuid,
  "ORIGINAL_AMOUNT" bigint NOT NULL CHECK ("ORIGINAL_AMOUNT" >= 0),
  "DISCOUNT_AMOUNT" bigint NOT NULL DEFAULT 0 CHECK ("DISCOUNT_AMOUNT" >= 0),
  "FINAL_AMOUNT" bigint NOT NULL CHECK ("FINAL_AMOUNT" >= 0),
  "PAYMENT_STATUS" text NOT NULL CHECK ("PAYMENT_STATUS" IN ('INITIATED', 'PENDING', 'PAID', 'FAILED', 'EXPIRED', 'CANCELLED', 'REFUNDED')),
  "PAYMENT_METHOD" text,
  "GATEWAY_ORDER_ID" varchar(100) NOT NULL UNIQUE,
  "GATEWAY_TRANSACTION_ID" varchar(100),
  "PAYMENT_PROOF_URL" text,
  "PAID_AT" timestamptz,
  "CANCELLED_AT" timestamptz,
  "REFUNDED_AT" timestamptz,
  "EXPIRED_AT" timestamptz,
  "CREATED_AT" timestamptz NOT NULL DEFAULT now(),
  "UPDATED_AT" timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS "IDX_GUEST_BOOK_INVITATION_ID" ON public."GUEST_BOOK" ("INVITATION_ID");
CREATE INDEX IF NOT EXISTS "IDX_GUEST_BOOK_CREATED_AT" ON public."GUEST_BOOK" ("CREATED_AT" DESC);
CREATE INDEX IF NOT EXISTS "IDX_INVITATION_USER_ID" ON public."INVITATION" ("USER_ID");
CREATE INDEX IF NOT EXISTS "IDX_INVITATION_PRODUCT_ID" ON public."INVITATION" ("PRODUCT_ID");
CREATE INDEX IF NOT EXISTS "IDX_INVITATION_GIFT_BANK_GIFT_ID" ON public."INVITATION_GIFT_BANK" ("GIFT_ID");
CREATE INDEX IF NOT EXISTS "IDX_CREDENTIAL_RESET_USER_ID" ON public."CREDENTIAL_RESET" ("USER_ID");
CREATE INDEX IF NOT EXISTS "IDX_AUDIT_LOG_USER_ID" ON public."AUDIT_LOG" ("USER_ID");

DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['PROFILE', 'USER_CREDENTIAL', 'CREDENTIAL_RESET', 'PRODUCT', 'PROMO', 'INVITATION', 'INVITATION_DATA_USER', 'INVITATION_EVENT',
    'INVITATION_GIFT', 'INVITATION_GIFT_BANK', 'INVITATION_GIFT_WALLET', 'GUEST_BOOK', 'AUDIT_LOG', 'TRANSACTIONS'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
  END LOOP;
END $$;
DROP POLICY IF EXISTS "Enable read access for all users" ON public."PRODUCT";
CREATE POLICY "Enable read access for all users" ON public."PRODUCT" FOR SELECT USING (true);

CREATE OR REPLACE FUNCTION public."UPDATE_UPDATED_AT_COLUMN"() RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  NEW."UPDATED_AT" = now();
  RETURN NEW;
END $$;
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['PROFILE', 'USER_CREDENTIAL', 'PRODUCT', 'PROMO', 'INVITATION', 'INVITATION_DATA_USER'] LOOP
    EXECUTE format('CREATE OR REPLACE TRIGGER %I BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public."UPDATE_UPDATED_AT_COLUMN"()', 'UPDATE_' || t || '_UPDATED_AT', t);
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_login_method text := CASE WHEN NEW.raw_app_meta_data->>'provider' = 'google' THEN 'google' ELSE 'email' END;
BEGIN
  INSERT INTO public."PROFILE" ("USER_ID", "EMAIL", "PHONE_NUMBER", "FULL_NAME", "LOGIN_METHOD")
  VALUES (NEW.id, NEW.email, NEW.phone, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', 'User'), v_login_method);
  IF v_login_method = 'email' THEN
    INSERT INTO public."USER_CREDENTIAL" ("USER_ID", "PASSWORD_HASH") VALUES (NEW.id, NEW.encrypted_password);
  END IF;
  RETURN NEW;
EXCEPTION
  WHEN unique_violation THEN RETURN NEW;
  WHEN OTHERS THEN
    RAISE WARNING 'Error creating profile: %', SQLERRM;
    RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.handle_user_update() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public."PROFILE" SET "EMAIL" = NEW.email, "PHONE_NUMBER" = NEW.phone,
    "FULL_NAME" = COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', "FULL_NAME")
  WHERE "USER_ID" = NEW.id;
  RETURN NEW;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'Error updating profile: %', SQLERRM;
  RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.handle_user_delete() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public."PROFILE" SET "IS_ACTIVE" = false WHERE "USER_ID" = OLD.id;
  RETURN OLD;
EXCEPTION WHEN OTHERS THEN
  RAISE WARNING 'Error deactivating profile: %', SQLERRM;
  RETURN OLD;
END $$;
CREATE OR REPLACE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
CREATE OR REPLACE TRIGGER on_auth_user_updated AFTER UPDATE ON auth.users FOR EACH ROW
  WHEN (OLD.email::text IS DISTINCT FROM NEW.email::text OR OLD.phone IS DISTINCT FROM NEW.phone OR OLD.raw_user_meta_data IS DISTINCT FROM NEW.raw_user_meta_data)
  EXECUTE FUNCTION public.handle_user_update();
CREATE OR REPLACE TRIGGER on_auth_user_deleted AFTER DELETE ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_user_delete();

-- Tujuh tema pertama, dari sebelum ada migrasi
INSERT INTO public."PRODUCT" ("PRODUCT_NAME", "COVER_IMAGE", "SEGMENTATION", "TIER", "PRODUCT_TYPE", "DESCRIPTION", "IS_ACTIVE", "BASE_PRICE_NO_PHOTO", "PROMO_PRICE_NO_PHOTO")
SELECT v.nama, v.sampul, v.segmen, 'gold', 'web', v.ket, v.aktif, 0, 0
FROM (VALUES
  ('Glasses', '/images/tema/glasses.webp', 'modern', 'Foto kalian memenuhi layar, tulisannya di atas kaca bening.', true),
  ('Poster', '/images/tema/poster.webp', 'minimalis', 'Kuning-hitam tegas dengan tanggal sebesar poster konser.', true),
  ('Aurora', '/images/tema/aurora.webp', 'modern', 'Kartu kaca tembus pandang di atas warna yang bergerak pelan.', true),
  ('Coretan', '/images/tema/coretan.webp', 'rustic', 'Coretan pulpen dan stabilo di buku tulis.', true),
  ('Beludru', '/images/tema/beludru.webp', 'elegant', 'Tirai beludru merah yang terbuka seperti panggung.', true),
  ('Petualangan', '/images/tema/petualangan.webp', 'modern', 'Permainan piksel singkat sebelum undangannya terbuka.', true),
  ('Traditional', '/images/tema/traditional.webp', 'adat', NULL, false)
) AS v(nama, sampul, segmen, ket, aktif)
WHERE NOT EXISTS (SELECT 1 FROM public."PRODUCT" p WHERE p."PRODUCT_NAME" = v.nama);
