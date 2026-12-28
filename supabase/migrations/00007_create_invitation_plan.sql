-- Planner acara: tugas, vendor, budget, dan susunan acara dalam satu tabel.
-- TASK    : TITLE, NOTE (penanggung jawab), DUE_DATE, DONE_AT
-- BUDGET  : TITLE, NOTE (vendor), AMOUNT, PAID, DUE_DATE (batas pelunasan)
-- VENDOR  : TITLE (nama), CATEGORY (jenis vendor), PHONE, AMOUNT (harga penawaran), NOTE, DONE_AT (dipilih)
-- LIMIT   : AMOUNT = batas budget, satu baris per undangan
-- RUNDOWN : TITLE, NOTE (penanggung jawab), DUE_DATE (hari), START_TIME
CREATE TABLE IF NOT EXISTS public."INVITATION_PLAN" (
  "PLAN_ID" uuid NOT NULL DEFAULT gen_random_uuid(),
  "INVITATION_ID" uuid NOT NULL,
  "KIND" text NOT NULL,
  "TITLE" text NOT NULL,
  "NOTE" text,
  "CATEGORY" text,
  "PHONE" text,
  "DUE_DATE" date,
  "START_TIME" time without time zone,
  "AMOUNT" bigint NOT NULL DEFAULT 0,
  "PAID" bigint NOT NULL DEFAULT 0,
  "DONE_AT" timestamp with time zone,
  "CREATED_AT" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "INVITATION_PLAN_pkey" PRIMARY KEY ("PLAN_ID"),
  CONSTRAINT "INVITATION_PLAN_INVITATION_ID_fkey" FOREIGN KEY ("INVITATION_ID")
    REFERENCES public."INVITATION"("INVITATION_ID") ON DELETE CASCADE,
  CONSTRAINT "INVITATION_PLAN_KIND_check" CHECK ("KIND" IN ('TASK', 'VENDOR', 'BUDGET', 'LIMIT', 'RUNDOWN')),
  CONSTRAINT "INVITATION_PLAN_MONEY_check" CHECK ("AMOUNT" >= 0 AND "PAID" >= 0)
);

CREATE INDEX IF NOT EXISTS "INVITATION_PLAN_INVITATION_ID_idx"
  ON public."INVITATION_PLAN" ("INVITATION_ID");
CREATE UNIQUE INDEX IF NOT EXISTS "INVITATION_PLAN_one_limit"
  ON public."INVITATION_PLAN" ("INVITATION_ID") WHERE "KIND" = 'LIMIT';

-- RLS aktif tanpa policy: hanya bisa diakses lewat API server yang memeriksa kepemilikan.
ALTER TABLE public."INVITATION_PLAN" ENABLE ROW LEVEL SECURITY;
