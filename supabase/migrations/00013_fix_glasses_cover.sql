-- Sampul Glasses masih di domain lama yang sudah tidak dipakai
UPDATE public."PRODUCT" SET "COVER_IMAGE" = '/images/tema/glasses.webp',
  "DESCRIPTION" = COALESCE("DESCRIPTION", 'Foto kalian memenuhi layar, tulisannya di atas kaca bening.')
WHERE "PRODUCT_NAME" = 'Glasses';
