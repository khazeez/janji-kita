// Bentuk yang sama di halaman Tema, Tamu, dan Transaksi: garis tinta di atas kertas
export const panel = 'coret bg-(--lembar)';
export const field = 'coret min-h-11 bg-(--lembar) px-4 text-sm text-white placeholder:text-gray-400 focus:outline-2 focus:outline-pink-600';
const button = 'flex min-h-11 items-center justify-center gap-2 whitespace-nowrap px-4 text-sm font-semibold transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-600';
export const primaryButton = `${button} coret bg-pink-600 text-white hover:bg-pink-500`;
export const secondaryButton = `${button} coret bg-(--lembar) hover:bg-gray-700`;
export const chip = (active: boolean) => `coret min-h-11 flex-shrink-0 whitespace-nowrap px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-pink-600 ${active ? 'bg-pink-600 text-white' : 'bg-(--lembar) hover:bg-gray-700'}`;
