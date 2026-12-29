import Link from 'next/link';
import { Check } from 'lucide-react';
import SectionHead from './SectionHead';
import { PACKAGE_LIST, packageFeatures, SHARED_FEATURES, themePackage } from '@/lib/packages';
import { formatPrice } from '@/lib/price';
import { getPublicProducts } from '@/lib/products';

const TILT = ['lg:-rotate-1', 'lg:-translate-y-4', 'lg:rotate-1'];

export default async function Price() {
  const themes = (await getPublicProducts()) || [];
  const themesOf = (tier: string) => themes.filter((t) => themePackage(t.tier).tier === tier).map((t) => t.productName).sort();
  return (
    <section id='harga' className='menyusul kertas-teduh scroll-mt-16 overflow-hidden px-5 py-16 sm:px-8 lg:py-24'>
      <div className='mx-auto max-w-6xl'>
        <SectionHead title={<>Bikin dulu, <span className='stabilo'>bayarnya nanti</span></>}>
          Ganti tema sepuluh kali? Boleh. Pamerkan dulu ke calon mertua? Silakan. Kamu baru bayar kalau sudah cocok dan mau disebar, sekali saja.
        </SectionHead>

        <ul className='mt-12 grid gap-6 lg:mt-16 lg:grid-cols-3 lg:gap-8'>
          {PACKAGE_LIST.map((p, i) => (
            <li key={p.tier} className={`kertas-asli coret flex flex-col bg-(--lembar) p-6 text-(--tinta) sm:p-8 ${TILT[i]}`}>
              <h3 className='judul text-3xl leading-tight'>{p.tier === 'gold' ? <span className='stabilo'>{p.name}</span> : p.name}</h3>
              <p className='mt-1 text-(--redup)'>{p.style}</p>
              <p className='judul mt-5 text-5xl leading-none'>{formatPrice(p.price)}</p>
              <ul className='mt-6 space-y-3'>
                {packageFeatures(p).map((item) => (
                  <li key={item} className='flex gap-3'>
                    <Check size={20} className='mt-0.5 flex-shrink-0 text-pink-600' aria-hidden='true' /> {item}
                  </li>
                ))}
              </ul>
              <div className='mb-8 mt-6 border-t-2 border-dashed border-(--tinta)/25 pt-4'>
                {themesOf(p.tier).length > 0 && (
                  <p className='leading-relaxed text-(--redup)'><strong className='font-semibold text-(--tinta)'>{themesOf(p.tier).length} tema:</strong> {themesOf(p.tier).join(', ')}</p>
                )}
              </div>
              <Link href={`/catalogue?kelas=${p.name.toLowerCase()}`} className={`tombol mt-auto flex min-h-12 items-center justify-center px-5 font-semibold ${p.tier === 'gold' ? 'bg-pink-600 text-white hover:bg-pink-700' : ''}`}>
                Lihat tema {p.name}
              </Link>
            </li>
          ))}
        </ul>

        <div className='mt-10 lg:mt-12'>
          <h3 className='font-semibold'>Di semua kelas sudah ada</h3>
          <ul className='mt-3 grid gap-x-8 gap-y-2 text-(--redup) sm:grid-cols-2'>
            {SHARED_FEATURES.map((item) => <li key={item} className='flex gap-3'><Check size={20} className='mt-0.5 flex-shrink-0 text-pink-600' aria-hidden='true' /> {item}</li>)}
          </ul>
          <p className='mt-5 max-w-2xl text-(--redup)'>Kelas yang lebih tinggi bisa memakai tema kelas di bawahnya. Mau naik kelas belakangan? Cukup bayar selisihnya.</p>
        </div>
      </div>
    </section>
  );
}
