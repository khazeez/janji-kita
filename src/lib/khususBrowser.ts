// Pustaka besar yang hanya jalan di browser. Pemeriksaan `window` membuat isinya tidak ikut masuk ke server.
const hanyaBrowser = () => Promise.reject(new Error('Hanya bisa dipakai di browser'));

export const muatExcel = (): Promise<typeof import('xlsx')> => (typeof window === 'undefined' ? hanyaBrowser() : import('xlsx'));
export const muatPembacaQr = (): Promise<typeof import('jsqr')> => (typeof window === 'undefined' ? hanyaBrowser() : import('jsqr'));
export const muatPanggung = (): Promise<typeof import('@/theme/kinetik/panggung')> => (typeof window === 'undefined' ? hanyaBrowser() : import('@/theme/kinetik/panggung'));
export const muatTaman = (): Promise<typeof import('@/theme/lorong/taman')> => (typeof window === 'undefined' ? hanyaBrowser() : import('@/theme/lorong/taman'));
