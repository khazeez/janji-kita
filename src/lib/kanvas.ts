/** Template yang disusun dari elemen bebas. Yang lain adalah tema bergambar dengan tata letak bawaan. */
export const KANVAS = ['Kosong', 'Kertas Pagi', 'Taman Sore'];
export const isKanvas = (productName?: string | null) => KANVAS.includes(productName || '');
