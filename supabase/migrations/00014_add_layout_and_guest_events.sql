-- Susunan undangan buatan pengguna: urutan bagian, hiasan, dan geseran. NULL = susunan asli tema.
ALTER TABLE public."INVITATION_DATA_USER" ADD COLUMN IF NOT EXISTS "LAYOUT" jsonb;
-- Acara yang boleh dilihat tamu ini, berisi daftar EVENT_ID. NULL = semua acara.
ALTER TABLE public."INVITATION_GUEST" ADD COLUMN IF NOT EXISTS "EVENT_IDS" jsonb;
