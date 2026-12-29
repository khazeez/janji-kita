-- Tema Manga. Aman dijalankan ulang: dilewati kalau sudah ada. Jalankan setelah kode temanya tayang.
INSERT INTO public."PRODUCT" ("PRODUCT_ID", "PRODUCT_NAME", "COVER_IMAGE", "SEGMENTATION", "DESCRIPTION", "PRODUCT_TYPE", "TIER",
  "BASE_PRICE_NO_PHOTO", "BASE_PRICE_WITH_PHOTO", "PROMO_PRICE_NO_PHOTO", "PROMO_PRICE_WITH_PHOTO", "FEATURES", "IS_PROMO", "IS_NEW", "IS_ACTIVE", "IS_DELETED")
SELECT gen_random_uuid(), 'Manga', '/images/tema/manga.webp', 'modern', 'Komik anime hitam putih: panel miring, garis kecepatan, dan balon kata.', 'web', 'gold',
  150000, 170000, 120000, 149000, '[]'::jsonb, false, true, true, false
WHERE NOT EXISTS (SELECT 1 FROM public."PRODUCT" p WHERE p."PRODUCT_NAME" = 'Manga');
