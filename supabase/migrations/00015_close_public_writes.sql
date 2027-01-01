-- Isi undangan hanya ditulis lewat server aplikasi (service role), yang memeriksa pemiliknya.
-- Kunci publik hanya boleh membaca, seperti yang dibutuhkan halaman tamu.
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['INVITATION_DATA_USER', 'INVITATION_EVENT', 'INVITATION_GIFT', 'INVITATION_GIFT_BANK', 'INVITATION_GIFT_WALLET'] LOOP
    EXECUTE format('DROP POLICY IF EXISTS allow_all_insert ON public.%I', t);
    EXECUTE format('DROP POLICY IF EXISTS allow_all_update ON public.%I', t);
    EXECUTE format('DROP POLICY IF EXISTS allow_all_delete ON public.%I', t);
    EXECUTE format('REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.%I FROM anon, authenticated', t);
  END LOOP;
END $$;
