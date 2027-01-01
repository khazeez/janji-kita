-- Aplikasi membaca dan menulis lewat server. Kunci publik hanya dipakai untuk login dan membaca daftar tema.
DROP POLICY IF EXISTS "Allow insert for authenticated users" ON public."INVITATION";
DROP POLICY IF EXISTS "Allow update for authenticated users" ON public."INVITATION";
DROP POLICY IF EXISTS "Allow insert for authenticated users" ON public."PROFILE";
DROP POLICY IF EXISTS "Allow read for authenticated users" ON public."PROFILE";
DROP POLICY IF EXISTS "Allow update for authenticated users" ON public."PROFILE";
DROP POLICY IF EXISTS "Users can view own credential" ON public."USER_CREDENTIAL";
DROP POLICY IF EXISTS "Users can view own favorites" ON public."USER_FAVORITES";
DROP POLICY IF EXISTS "Users can insert own favorites" ON public."USER_FAVORITES";
DROP POLICY IF EXISTS "Users can delete own favorites" ON public."USER_FAVORITES";

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;
GRANT SELECT ON public."PRODUCT" TO anon, authenticated;

-- Fungsi pemicu tidak untuk dipanggil dari luar. Pemicunya sendiri tetap berjalan.
REVOKE EXECUTE ON FUNCTION public.handle_new_user(), public.handle_user_update(), public.handle_user_delete() FROM PUBLIC, anon, authenticated;
ALTER FUNCTION public.handle_new_user() SET search_path = '';
ALTER FUNCTION public.handle_user_update() SET search_path = '';
ALTER FUNCTION public.handle_user_delete() SET search_path = '';
