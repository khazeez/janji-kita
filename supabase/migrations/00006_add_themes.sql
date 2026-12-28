-- 15 tema baru. Aman dijalankan ulang: tema yang namanya sudah ada dilewati.
-- Jalankan setelah kode temanya tayang; sebelum itu katalog menampilkan tema Glasses sebagai gantinya.
INSERT INTO public."PRODUCT" ("PRODUCT_ID", "PRODUCT_NAME", "COVER_IMAGE", "SEGMENTATION", "DESCRIPTION", "PRODUCT_TYPE", "TIER",
  "BASE_PRICE_NO_PHOTO", "BASE_PRICE_WITH_PHOTO", "PROMO_PRICE_NO_PHOTO", "PROMO_PRICE_WITH_PHOTO", "FEATURES", "IS_PROMO", "IS_NEW", "IS_ACTIVE", "IS_DELETED")
SELECT gen_random_uuid(), t.name, '/images/tema/' || lower(t.name) || '.webp', t.segment, t.description, 'web', 'gold',
  150000, 170000, 120000, 149000, '[]'::jsonb, false, true, true, false
FROM (VALUES
  ('Samudra', 'modern', 'Kapal layar dan ombak untuk petualangan bajak laut.'),
  ('Monokrom', 'minimalis', 'Hitam-putih dengan tulisan yang berbalik warna di garis tengah.'),
  ('Shinobi', 'modern', 'Malam ninja di bawah bulan besar, terbuka dengan satu tebasan.'),
  ('Gulungan', 'rustic', 'Gulungan pesan ninja dengan goresan kuas di kertas washi.'),
  ('Robotika', 'modern', 'Robot mainan retro yang ceria dari masa depan.'),
  ('Origami', 'minimalis', 'Lipatan kertas yang terbuka dan burung kertas terbang.'),
  ('Lorong', 'modern', 'Zoom 3D menembus lorong gapura.'),
  ('Jawa', 'adat', 'Gunungan wayang, batik kawung, dan warna sogan.'),
  ('Minang', 'adat', 'Rumah gadang, marawa, dan songket khas Padang.'),
  ('Bali', 'adat', 'Candi bentar yang terbuka, bunga kamboja, dan kain poleng.'),
  ('Islami', 'elegant', 'Pintu mihrab dengan ubin bintang.'),
  ('Hindu', 'elegant', 'Mandala teratai yang mekar dan untaian marigold.'),
  ('Katolik', 'elegant', 'Jendela mawar kaca patri dan lengkung gotik.'),
  ('Pahlawan', 'modern', 'Komik pahlawan super dengan panel tebal dan ledakan tulisan.'),
  ('Kinetik', 'modern', 'Motion graphic 3D dengan kubus berputar dan pita berjalan.')
) AS t(name, segment, description)
WHERE NOT EXISTS (SELECT 1 FROM public."PRODUCT" p WHERE p."PRODUCT_NAME" = t.name);
