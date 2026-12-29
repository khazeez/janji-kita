/** Gambar sampul tema: "Pecel Lele" → /images/tema/pecel-lele.webp */
export const themeCover = (name: string) => `/images/tema/${encodeURIComponent(name.toLowerCase().replaceAll(' ', '-'))}.webp`;
