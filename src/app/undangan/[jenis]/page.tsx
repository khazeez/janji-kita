import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import FAQ from '@/components/layout/faq';
import Price from '@/components/landing/Price';
import JsonLd from '@/components/seo/JsonLd';
import WhatsAppFloating from '@/components/WhatsAppFloating';
import CopyWords from '@/components/landing/CopyWords';
import { LANDING_PAGES } from '@/lib/stylePages';
import { breadcrumbs, pageMetadata } from '@/lib/site';
import { LOWEST_PRICE } from '@/lib/packages';
import { siteFont } from '@/lib/siteFont';
import { smallCover } from '@/lib/themeCover';

type Props = { params: Promise<{ jenis: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => LANDING_PAGES.map((page) => ({ jenis: page.slug }));

const find = async (params: Props['params']) => {
  const { jenis } = await params;
  return LANDING_PAGES.find((page) => page.slug === jenis);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await find(params);
  return page ? pageMetadata({ title: page.title, description: page.description, path: `/undangan/${page.slug}` }) : {};
}

export default async function EventPage({ params }: Props) {
  const page = await find(params);
  if (!page) notFound();
  return (
    <div className={siteFont}>
      <JsonLd data={breadcrumbs([['Beranda', '/'], [page.label, `/undangan/${page.slug}`]])} />
      <Navbar />
      <main>
        <section className='kertas-polos overflow-hidden px-5 pb-20 pt-28 sm:px-8 lg:pb-28'>
          <div className='mx-auto grid max-w-6xl grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-14 lg:grid-cols-[minmax(0,1fr)_460px]'>
            <div>
              <h1 className='judul text-balance text-5xl leading-[1.05] sm:text-6xl xl:text-[4.25rem]'>
                {page.heading[0]} <span className='stabilo'>{page.heading[1]}</span>
              </h1>
              <p className='mt-6 max-w-lg text-lg leading-relaxed text-(--redup)'>{page.intro}</p>
              <div className='mt-8 flex flex-wrap items-center gap-x-5 gap-y-3'>
              <Link href={`/create?step=data&category=${page.category}`} className='inline-flex min-h-14 items-center tombol bg-pink-600 px-7 text-lg font-semibold text-white hover:bg-pink-700'>
                Bikin undangannya, gratis
              </Link>
              {page.example && (
                <Link href={`/contoh/${encodeURIComponent(page.example)}`} className='inline-flex min-h-11 items-center font-semibold text-pink-700 underline underline-offset-4 hover:text-(--tinta)'>Lihat contohnya</Link>
              )}
              </div>
              <p className='mt-4 text-(--redup)'><strong className='stabilo font-semibold text-(--tinta)'>{page.price ? page.price.replace('mulai', 'Mulai') : `Mulai ${LOWEST_PRICE}`}</strong> sekali bayar, nanti kalau sudah mau disebar.</p>
            </div>
            <div aria-hidden='true' className='relative mx-auto h-[380px] w-[300px] sm:h-[460px] sm:w-[400px]'>
              {page.themes.slice(0, 3).map((name, i) => (
                <img
                  key={name} src={smallCover(name)} alt='' width={360} height={514}
                  className={`absolute aspect-[7/10] w-[62%] border-[6px] border-[#fff] object-cover shadow-[0_10px_24px_-10px_rgba(29,43,107,.5)] ${
                    (page.themes.length < 3 ? ['left-0 top-[2%] z-10 -rotate-6', 'right-0 top-[14%] rotate-6'] : ['left-[19%] top-[8%] z-10', 'left-0 top-[2%] -rotate-9', 'right-0 top-[12%] rotate-9'])[i]
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        <section className='px-5 py-20 sm:px-8 lg:py-28'>
          <ul className='baris mx-auto max-w-6xl'>
            {page.story.map((item) => (
              <li key={item.title} className='grid gap-x-10 gap-y-3 py-9 lg:grid-cols-[1fr_1.4fr] lg:items-center'>
                <h2 className='judul text-balance text-3xl leading-tight sm:text-4xl'>{item.title}</h2>
                <p className='max-w-xl text-lg leading-relaxed text-(--redup)'>{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className='kertas-garis px-5 py-20 sm:px-8 lg:py-28'>
          <div className='mx-auto max-w-6xl'>
            <h2 className='judul text-balance text-4xl leading-[1.1] md:text-6xl'>Tema yang cocok buat acaramu</h2>
            {page.category !== 'wedding' && (
              <p className='mt-4 max-w-xl text-lg leading-relaxed text-(--redup)'>Sebagian contoh memakai nama pengantin. Tenang, tulisannya ikut berubah sesuai acaramu.</p>
            )}
            <ul className={`mt-10 grid grid-cols-2 gap-x-5 gap-y-9 sm:gap-x-8 ${page.themes.length < 3 ? 'max-w-xl' : 'sm:grid-cols-4'}`}>
              {page.themes.map((name) => (
                <li key={name} className='odd:-rotate-1 even:rotate-1'>
                  <Link href={`/catalogue/${encodeURIComponent(name)}`} className='foto relative block transition-transform hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pink-600'>
                    <img src={smallCover(name)} alt={`${page.label} digital tema ${name}`} width={360} height={514} loading='lazy' decoding='async' className='aspect-[7/10] w-full object-cover' />
                    <span className='judul block pb-1 pt-3 text-center text-2xl'>{name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href='/catalogue' className='mt-10 inline-flex min-h-11 items-center font-semibold text-pink-700 underline underline-offset-4 hover:text-(--tinta)'>Lihat semua tema</Link>
          </div>
        </section>

        {page.words && (
          <section className='px-5 py-20 sm:px-8 lg:py-28'>
            <div className='mx-auto max-w-6xl'>
              <h2 className='judul text-balance text-4xl leading-[1.1] md:text-6xl'>Contoh kata-katanya</h2>
              <p className='mt-4 max-w-xl text-lg leading-relaxed text-(--redup)'>Salin yang paling mirip dengan caramu bicara, lalu ubah sesukamu.</p>
              <ul className='baris mt-8'>
                {page.words.map((item) => (
                  <li key={item.title} className='grid gap-x-10 gap-y-2 py-7 lg:grid-cols-[1fr_1.9fr_auto]'>
                    <h3 className='judul text-2xl leading-tight'>{item.title}</h3>
                    <p className='max-w-2xl text-lg leading-relaxed text-(--redup)'>{item.text}</p>
                    <div><CopyWords text={item.text} name={item.title} /></div>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        <Price />
        <FAQ items={page.questions} />
      </main>
      <Footer />
      <WhatsAppFloating />
    </div>
  );
}
