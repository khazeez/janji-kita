// Undangan tampil di /<slug>, jadi nama halaman aplikasi tidak boleh dipakai
const RESERVED = [
  'about', 'api', 'auth', 'blog', 'buku-tamu', 'catalogue', 'checkin', 'contoh', 'create', 'dashboard', 'foto', 'invitation', 'payment', 'sapa',
  'sign-in', 'sign-up', 'undangan', 'audio', 'images', 'fonts', 'admin', 'syarat', 'privasi', 'lisensi', 'harga', 'bantuan', 'template', 'aset', 'studio', 'akun',
];

export function slugify(text: string) {
  return text
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 60)
    .replace(/-$/, '');
}

/** Pesan error, atau null kalau link boleh dipakai */
export function slugProblem(slug: string) {
  if (slug.length < 3) return 'Link minimal 3 karakter.';
  if (slug !== slugify(slug)) return 'Link hanya boleh berisi huruf kecil, angka, dan tanda strip.';
  if (RESERVED.includes(slug)) return 'Link ini dipakai oleh JanjiKita. Coba nama lain.';
  return null;
}
