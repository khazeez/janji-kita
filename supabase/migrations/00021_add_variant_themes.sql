-- 15 variasi dari tema yang sudah ada. Aman dijalankan ulang: yang namanya sudah ada dilewati. Jalankan setelah kode temanya tayang.
INSERT INTO public."PRODUCT" ("PRODUCT_ID", "PRODUCT_NAME", "COVER_IMAGE", "SEGMENTATION", "DESCRIPTION", "PRODUCT_TYPE", "TIER",
  "BASE_PRICE_NO_PHOTO", "BASE_PRICE_WITH_PHOTO", "PROMO_PRICE_NO_PHOTO", "PROMO_PRICE_WITH_PHOTO", "FEATURES", "IS_PROMO", "IS_NEW", "IS_ACTIVE", "IS_DELETED")
SELECT gen_random_uuid(), v.nama, '/images/tema/' || replace(lower(v.nama), ' ', '-') || '.webp', v.segmen, v.ket, 'web', v.kelas,
  v.harga, NULL, v.harga, NULL, '[]'::jsonb, false, true, true, false
FROM (VALUES
  ('Coretan Kapur', 'rustic', 'silver', 79000, 'Coretan kapur di papan tulis hijau. Nama kalian digambar pelan-pelan, lalu fotonya ditempel satu per satu.'),
  ('Poster Merah', 'minimalis', 'silver', 79000, 'Poster konser merah dan biru tua dengan tanggal raksasa. Lantang, tegas, dan langsung ke intinya.'),
  ('Origami Malam', 'minimalis', 'silver', 79000, 'Burung dan perahu kertas di langit malam biru. Ceritanya tersusun seperti lembaran yang ditumpuk.'),
  ('Aurora Malam', 'modern', 'silver', 79000, 'Cahaya ungu, biru, dan hijau yang bergerak pelan di langit gelap, dengan foto kalian di tengahnya.'),
  ('Glasses Putih', 'modern', 'silver', 79000, 'Kaca bening di atas foto yang terang. Bersih, ringan, dan elegan.'),
  ('Beludru Zamrud', 'elegant', 'gold', 149000, 'Tirai beludru hijau zamrud dan lampu gantung emas. Tirainya terbuka, lalu kalian yang jadi pemeran utamanya.'),
  ('Islami Zamrud', 'elegant', 'gold', 149000, 'Taj Mahal, ranting berbunga, dan warna hijau zamrud. Kisah cinta yang tenang dari awal sampai akhir.'),
  ('Katolik Putih', 'elegant', 'gold', 149000, 'Mawar putih dan hijau daun di bawah lengkung gereja. Lembut dan khidmat.'),
  ('Hindu Merak', 'elegant', 'gold', 149000, 'Sepasang merak, untaian marigold, dan warna hijau kebiruan dari bulunya.'),
  ('Shinobi Fajar', 'modern', 'gold', 149000, 'Matahari merah terbit di balik bambu. Pesan rahasianya dibuka saat langit mulai terang.'),
  ('Gulungan Indigo', 'rustic', 'gold', 149000, 'Gulungan kertas berbingkai kain indigo, dengan bunga sakura dan burung bangau.'),
  ('Bali Senja', 'adat', 'gold', 149000, 'Gapura Bali saat langit berubah merah muda dan ungu. Kamboja di mana-mana.'),
  ('Minang Hitam', 'adat', 'gold', 149000, 'Rumah gadang dalam hitam, emas, dan merah. Warna marawa yang dibuat lebih anggun.'),
  ('Jawa Gadung', 'adat', 'platinum', 249000, 'Gunungan, wayang, dan batik kawung dalam hijau gadung. Lengkap dengan untaian melati.'),
  ('Petualangan Senja', 'modern', 'platinum', 249000, 'Game petualangan saat langit ungu. Tamu mengumpulkan bintang dulu sebelum undangannya terbuka.')
) AS v(nama, segmen, kelas, harga, ket)
WHERE NOT EXISTS (SELECT 1 FROM public."PRODUCT" p WHERE p."PRODUCT_NAME" = v.nama);
