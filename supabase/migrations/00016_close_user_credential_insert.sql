-- Hanya diisi pemicu handle_new_user, yang berjalan dengan hak pemilik database. Kunci publik tidak boleh menulis.
DROP POLICY IF EXISTS "Service role can insert credential" ON public."USER_CREDENTIAL";
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public."USER_CREDENTIAL" FROM anon, authenticated;
