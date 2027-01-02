/** Tanda undangan yang sedang bisa dibuka tamu. `diSampul` untuk di atas gambar, warnanya tetap di kedua mode. */
export function Online({ diSampul }: { diSampul?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full bg-[#e3f3dc] px-2.5 py-1 text-xs font-semibold leading-none text-[#2c5a25] ${diSampul ? 'pointer-events-none absolute left-2 top-2 z-10 shadow-sm' : ''}`}>
      <span aria-hidden='true' className='titik-online relative h-2 w-2 rounded-full bg-[#3f9a35]' /> Online
    </span>
  );
}

/** Foto profil, atau huruf depan namanya */
export function Avatar({ nama, foto, className = 'h-9 w-9 text-sm' }: { nama: string; foto?: string; className?: string }) {
  return foto
    ? <img src={foto} alt='' referrerPolicy='no-referrer' className={`${className} flex-shrink-0 rounded-full object-cover`} />
    : <span aria-hidden='true' className={`${className} flex flex-shrink-0 items-center justify-center rounded-full bg-pink-600 font-semibold uppercase text-white`}>{nama.charAt(0)}</span>;
}
