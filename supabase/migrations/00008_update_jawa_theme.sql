-- Tema Jawa dirombak jadi pagelaran wayang; barisnya tetap, deskripsinya disesuaikan. Aman dijalankan ulang.
UPDATE public."PRODUCT"
SET "DESCRIPTION" = 'Pagelaran wayang yang hidup: kayon terangkat, Arjuna bertemu Sembadra, lengkap dengan batik asli.', "UPDATED_AT" = now()
WHERE "PRODUCT_NAME" = 'Jawa';
