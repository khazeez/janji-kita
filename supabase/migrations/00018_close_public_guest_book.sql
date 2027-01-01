-- Ucapan dibaca dan dikirim lewat server aplikasi, yang memeriksa isinya. Kunci publik tidak perlu akses apa pun.
DROP POLICY IF EXISTS allow_all_select ON public."GUEST_BOOK";
DROP POLICY IF EXISTS enable_insert_all ON public."GUEST_BOOK";
REVOKE SELECT, INSERT, UPDATE, DELETE, TRUNCATE ON public."GUEST_BOOK" FROM anon, authenticated;
