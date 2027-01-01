/** Pengganti `sharp` saat build untuk Cloudflare */
export default function tanpaSharp(): never {
  throw new Error('sharp tidak tersedia di Cloudflare');
}
