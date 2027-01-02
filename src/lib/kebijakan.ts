// Aturan produk yang boleh berubah tanpa menyentuh kode lain. Harga tidak di sini: template di tabel PRODUCT, kredit dan perpanjangan di SHOP_ITEM.
export const KEBIJAKAN = {
  /** Kredit terbit gratis, sekali untuk tiap akun */
  kreditGratis: 2,
  /** Lama undangan aktif setelah terbit */
  bulanTerbit: 6,
  /** Undangan dari kredit gratis menampilkan "Dibuat dengan JanjiKita" */
  merekDiGratis: true,
  /** Pengingat di dashboard sebelum masa aktif habis */
  hariPengingat: 30,
  /** Foto di pustaka tiap akun */
  maksFoto: 300,
  /** Desain di tiap akun, hanya untuk menahan penyalahgunaan */
  maksDesain: 200,
};
