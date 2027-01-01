const file = (name: string) => `${encodeURIComponent(name.toLowerCase().replaceAll(' ', '-'))}.webp`;

/** Gambar sampul tema: "Pecel Lele" → /images/tema/pecel-lele.webp */
export const themeCover = (name: string) => `/images/tema/${file(name)}`;

/** Lebar 360px untuk kartu kecil, dibuat oleh scripts/sampul-kecil.mjs */
export const smallCover = (name: string) => `/images/tema-kecil/${file(name)}`;
