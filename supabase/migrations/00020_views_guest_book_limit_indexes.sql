-- Hitungan dibuka. Hanya server aplikasi yang boleh memanggilnya.
CREATE OR REPLACE FUNCTION public.count_invitation_view(p_id uuid) RETURNS void
LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$
  UPDATE public."INVITATION" SET "VIEW_COUNT" = coalesce("VIEW_COUNT", 0) + 1 WHERE "INVITATION_ID" = p_id;
$$;
REVOKE EXECUTE ON FUNCTION public.count_invitation_view(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.count_invitation_view(uuid) TO service_role;

-- Pengenal pengirim untuk membatasi spam ucapan. Isinya kode acak harian, bukan alamat IP.
ALTER TABLE public."GUEST_BOOK" ADD COLUMN IF NOT EXISTS "SENDER_HASH" text;

CREATE INDEX IF NOT EXISTS "IDX_INVITATION_EVENT_INVITATION_ID" ON public."INVITATION_EVENT" ("INVITATION_ID");
CREATE INDEX IF NOT EXISTS "IDX_INVITATION_GIFT_WALLET_GIFT_ID" ON public."INVITATION_GIFT_WALLET" ("GIFT_ID");
CREATE INDEX IF NOT EXISTS "IDX_USER_FAVORITES_PRODUCT_ID" ON public."USER_FAVORITES" ("PRODUCT_ID");
