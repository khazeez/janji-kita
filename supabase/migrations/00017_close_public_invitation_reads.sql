-- Isi undangan dibaca lewat server aplikasi. Dengan kunci publik, siapa pun bisa mengambil nama, alamat,
-- dan rekening semua undangan sekaligus, termasuk yang masih draf.
DROP POLICY IF EXISTS "allow select for all" ON public."INVITATION";
DROP POLICY IF EXISTS allow_all_select ON public."INVITATION_DATA_USER";
DROP POLICY IF EXISTS allow_all_select ON public."INVITATION_EVENT";
DROP POLICY IF EXISTS allow_all_select ON public."INVITATION_GIFT";
DROP POLICY IF EXISTS allow_all_select ON public."INVITATION_GIFT_BANK";
DROP POLICY IF EXISTS allow_all_select ON public."INVITATION_GIFT_WALLET";
REVOKE SELECT ON public."INVITATION", public."INVITATION_DATA_USER", public."INVITATION_EVENT",
  public."INVITATION_GIFT", public."INVITATION_GIFT_BANK", public."INVITATION_GIFT_WALLET" FROM anon, authenticated;
