-- Kelas tiap tema dan harganya: Santai (silver) 79.000, Seru (gold) 149.000, Spesial (platinum) 249.000.
-- Aplikasi memakai TIER; kolom harga disamakan supaya isi database tidak menyesatkan.
UPDATE public."PRODUCT" SET "TIER" = CASE
  WHEN "PRODUCT_NAME" IN ('Coretan', 'Origami', 'Monokrom', 'Poster', 'Glasses', 'Aurora') THEN 'silver'
  WHEN "PRODUCT_NAME" IN ('Jawa', 'Manga', 'Petualangan', 'Kinetik', 'Lorong') THEN 'platinum'
  ELSE 'gold' END;
UPDATE public."PRODUCT" SET
  "BASE_PRICE_NO_PHOTO" = CASE "TIER" WHEN 'silver' THEN 79000 WHEN 'gold' THEN 149000 ELSE 249000 END,
  "PROMO_PRICE_NO_PHOTO" = CASE "TIER" WHEN 'silver' THEN 79000 WHEN 'gold' THEN 149000 ELSE 249000 END,
  "BASE_PRICE_WITH_PHOTO" = NULL, "PROMO_PRICE_WITH_PHOTO" = NULL;

-- Data percobaan, bukan tema yang dijual
UPDATE public."PRODUCT" SET "IS_ACTIVE" = false WHERE "PRODUCT_NAME" = 'Traditional';
