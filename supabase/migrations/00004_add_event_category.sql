-- Jenis dan nama acara, supaya undangan tidak hanya untuk pernikahan.
-- Undangan yang sudah ada otomatis tercatat sebagai pernikahan.
ALTER TABLE public."INVITATION"
  ADD COLUMN IF NOT EXISTS "EVENT_CATEGORY" text NOT NULL DEFAULT 'wedding',
  ADD COLUMN IF NOT EXISTS "EVENT_TITLE" text;

ALTER TABLE public."INVITATION" DROP CONSTRAINT IF EXISTS "INVITATION_EVENT_CATEGORY_check";
ALTER TABLE public."INVITATION" ADD CONSTRAINT "INVITATION_EVENT_CATEGORY_check"
  CHECK ("EVENT_CATEGORY" IN ('wedding', 'birthday', 'circumcision', 'gathering', 'corporate', 'other'));
