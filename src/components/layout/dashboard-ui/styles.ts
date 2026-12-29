// Bentuk yang sama di halaman Tamu, Ucapan, dan Transaksi. Bingkai hanya untuk tombol, isian, dan angka ringkasan; daftar dibiarkan lepas di atas halaman.
export const rows = 'divide-y divide-(--tinta)/15';
export const field = 'coret min-h-11 bg-(--lembar) px-4 text-sm text-white placeholder:text-gray-400 focus:outline-2 focus:outline-pink-600';
const button = 'flex min-h-11 items-center justify-center gap-2 whitespace-nowrap px-4 text-sm font-semibold transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600';
export const primaryButton = `${button} coret bg-pink-600 text-white hover:bg-pink-500`;
export const secondaryButton = `${button} coret bg-(--lembar) hover:bg-gray-700`;
/** Tombol pendamping: tanpa bingkai supaya tombol utama menonjol */
export const quietButton = `${button} rounded-lg px-2! hover:bg-gray-700`;
export const tab = (active: boolean) => `min-h-11 flex-shrink-0 whitespace-nowrap border-b-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-pink-600 ${active ? 'border-pink-600 font-semibold' : 'border-transparent text-gray-300 hover:text-white'}`;
export const tabs = 'scrollbar-hide flex gap-6 overflow-x-auto';
