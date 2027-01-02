/** Ukuran huruf (persen lebar layar) supaya nama pendek terlihat besar dan nama panjang tetap muat */
function nameSize(name: string) {
  const longestWord = Math.max(...name.split(/\s+/).map((word) => word.length), 1);
  return Math.max(3.5, Math.min(13, 200 / name.length, 135 / longestWord));
}

interface Props {
  /** Nama acara */
  title: string;
  isWedding: boolean;
  /** Tamu yang sedang disapa; null = layar menunggu */
  guest: { id: string; name: string } | null;
  recent?: string[];
}

/** Isi layar sapa. Ukurannya mengikuti wadahnya, jadi dipakai di TV dan di contoh pada halaman buku tamu. */
export default function GreetingView({ title, isWedding, guest, recent = [] }: Props) {
  return (
    <div className='kertas-asli relative h-full w-full overflow-hidden bg-[#2f3a2a] text-center text-[#fffdf8] [container-type:size]'>
      <div aria-hidden={!!guest} className='flex h-full flex-col items-center justify-center px-[6cqw]'>
        <p style={{ fontSize: 'min(2.6cqw, 5cqh)' }}>{isWedding ? 'Selamat datang di pernikahan' : 'Selamat datang di'}</p>
        <p className='judul mt-[2cqh] max-w-full text-balance break-words leading-[1.08]' style={{ fontSize: `min(${nameSize(title)}cqw, 34cqh)` }}>{title}</p>
        {recent.length > 0 && (
          <p className='absolute inset-x-[6cqw] bottom-[6cqh] truncate text-[#fffdf8]/80' style={{ fontSize: 'min(1.8cqw, 3.6cqh)' }}>
            Baru datang: {recent.join(', ')}
          </p>
        )}
      </div>

      {guest && (
        <div key={guest.id} className='sapa-masuk absolute inset-0 flex flex-col items-center justify-center kertas-polos px-[6cqw] text-[#2f3a2a]'>
          <p style={{ fontSize: 'min(3.4cqw, 7cqh)' }}>Selamat datang,</p>
          <p className='judul mt-[2cqh] max-w-full text-balance break-words leading-[1.08] text-pink-700' style={{ fontSize: `min(${nameSize(guest.name)}cqw, 34cqh)` }}>{guest.name}</p>
          <p className='mt-[5cqh] max-w-full truncate' style={{ fontSize: 'min(2.2cqw, 4.4cqh)' }}>Terima kasih sudah hadir di {isWedding ? `pernikahan ${title}` : title}</p>
        </div>
      )}
    </div>
  );
}
