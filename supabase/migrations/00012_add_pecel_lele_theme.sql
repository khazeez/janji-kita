-- Tema Pecel Lele (kelas Seru). Aman dijalankan ulang: dilewati kalau sudah ada. Jalankan setelah kode temanya tayang.
INSERT INTO public."PRODUCT" ("PRODUCT_ID", "PRODUCT_NAME", "COVER_IMAGE", "SEGMENTATION", "DESCRIPTION", "PRODUCT_TYPE", "TIER",
  "BASE_PRICE_NO_PHOTO", "BASE_PRICE_WITH_PHOTO", "PROMO_PRICE_NO_PHOTO", "PROMO_PRICE_WITH_PHOTO", "FEATURES", "IS_PROMO", "IS_NEW", "IS_ACTIVE", "IS_DELETED")
SELECT gen_random_uuid(), 'Pecel Lele', '/images/tema/pecel-lele.webp', 'rustic', 'Spanduk warung tenda pinggir jalan. Kainnya terangkat, tamu dipersilakan duduk, dan fotomu disajikan di atas piring.', 'web', 'gold',
  149000, NULL, 149000, NULL, '[]'::jsonb, false, true, true, false
WHERE NOT EXISTS (SELECT 1 FROM public."PRODUCT" p WHERE p."PRODUCT_NAME" = 'Pecel Lele');
