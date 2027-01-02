'use client';

import { useEffect, useRef, useState } from 'react';
import { CalendarHeart, Gift, Images, MailCheck, Music, UserRound, UsersRound, VolumeX, type LucideIcon } from 'lucide-react';
import { dilepas, type Part } from '@/lib/susunan';
import { getPeople, hasGifts, type ThemeContext } from './index';

/** Bagian lain yang masih satu urusan, supaya penandanya tidak padam di tengah jalan */
const RUMPUN: Record<string, string> = { people: 'people', events: 'events', calendar: 'events', count: 'events', gallery: 'gallery', gift: 'gift', rsvp: 'rsvp' };

interface Props {
  ctx: ThemeContext;
  hanya?: string[];
  belumDibaca: number;
  musik: boolean;
  gantiMusik: () => void;
}

/** Baris tombol di bawah layar: langsung ke mempelai, acara, galeri, hadiah, dan RSVP */
export default function Navigasi({ ctx, hanya, belumDibaca, musik, gantiMusik }: Props) {
  const { data, view } = ctx;
  const ref = useRef<HTMLElement>(null);
  const [aktif, setAktif] = useState('');

  const tujuan = ([
    ['people', view.isWedding ? 'Mempelai' : 'Profil', view.isWedding ? UsersRound : UserRound, getPeople(data, view).length > 0],
    ['events', 'Acara', CalendarHeart, view.events.length > 0],
    ['gallery', 'Galeri', Images, view.photos.length > 1],
    ['gift', 'Hadiah', Gift, hasGifts(data.invitationGift)],
    ['rsvp', 'RSVP', MailCheck, true],
  ] as [string, string, LucideIcon, boolean][]).filter(([bagian, , , ada]) => (hanya ? hanya.includes(bagian) : ada && !dilepas(data, bagian as Part)));

  useEffect(() => {
    const tema = ref.current?.closest('.tema');
    if (!tema || !('IntersectionObserver' in window)) return;
    // Yang ditandai adalah bagian yang sedang dibaca, sedikit di bawah tepi atas layar
    const lihat = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) setAktif(RUMPUN[(target as HTMLElement).dataset.tujuan?.split(' ')[0] || target.className.match(/s-(\w+)/)?.[1] || ''] || '');
      }
    }, { rootMargin: '-15% 0px -84% 0px' });
    tema.querySelectorAll('.tema-main section').forEach((s) => lihat.observe(s));
    return () => lihat.disconnect();
  }, [tujuan.length]);

  const pergi = (bagian: string) => {
    const tema = ref.current?.closest<HTMLElement>('.tema');
    const el = tema?.querySelector<HTMLElement>(`section.s-${bagian}, section[data-tujuan~='${bagian}']`);
    if (!tema || !el) return;
    // Di dalam bingkai HP yang bergulir temanya sendiri, dan bingkainya bisa diperkecil
    const wadah = tema.classList.contains('tema-frame') ? tema : document.scrollingElement!;
    const skala = wadah === tema ? tema.getBoundingClientRect().width / tema.offsetWidth || 1 : 1;
    const atas = () => wadah.scrollTop + (el.getBoundingClientRect().top - (wadah === tema ? tema.getBoundingClientRect().top : 0)) / skala;
    const tenang = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const jauh = tenang ? 0 : atas() >= wadah.scrollTop ? -220 : 220;
    // Langsung ke dekatnya, lalu meluncur sebentar. Tujuannya dihitung ulang terus karena tinggi bagian baru pasti setelah digambar.
    let mulai = 0;
    let batal = false;
    const berhenti = () => { batal = true; };
    window.addEventListener('touchstart', berhenti, { once: true, passive: true });
    window.addEventListener('wheel', berhenti, { once: true, passive: true });
    const luncur = (kini: number) => {
      mulai ||= kini;
      const sisa = 1 - Math.min(1, (kini - mulai) / 500);
      if (!batal) wadah.scrollTo({ top: atas() + jauh * sisa ** 3, behavior: 'instant' });
      if (!batal && sisa > 0) return void requestAnimationFrame(luncur);
      window.removeEventListener('touchstart', berhenti);
      window.removeEventListener('wheel', berhenti);
    };
    wadah.scrollTo({ top: atas() + jauh, behavior: 'instant' });
    requestAnimationFrame(luncur);
  };

  return (
    <nav ref={ref} className='k-nav' aria-label='Bagian undangan'>
      {tujuan.map(([bagian, label, Ikon]) => (
        <button key={bagian} type='button' onClick={() => pergi(bagian)} aria-current={aktif === bagian || undefined}>
          <span><Ikon size={19} aria-hidden='true' />{bagian === 'rsvp' && belumDibaca > 0 && <i aria-hidden='true' />}</span>
          {label}
          {bagian === 'rsvp' && belumDibaca > 0 && <span className='sr-only'>, {belumDibaca} ucapan belum dibaca</span>}
        </button>
      ))}
      <button type='button' onClick={gantiMusik} aria-label={musik ? 'Matikan musik' : 'Putar musik'}>
        <span>{musik ? <Music size={19} aria-hidden='true' /> : <VolumeX size={19} aria-hidden='true' />}</span>
        Musik
      </button>
    </nav>
  );
}
