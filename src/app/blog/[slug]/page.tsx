import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import JsonLd from '@/components/seo/JsonLd';
import { ARTICLES, ARTICLE_DATE, readingMinutes } from '@/lib/articles';
import { SITE_NAME, SITE_URL, breadcrumbs, pageMetadata } from '@/lib/site';
import { siteFont } from '@/lib/siteFont';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => ARTICLES.map(({ slug }) => ({ slug }));

const find = async (params: Props['params']) => {
  const { slug } = await params;
  return ARTICLES.find((article) => article.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const article = await find(params);
  if (!article) return {};
  const metadata = pageMetadata({ title: article.title, description: article.description, path: `/blog/${article.slug}` });
  return { ...metadata, openGraph: { ...metadata.openGraph, type: 'article', publishedTime: ARTICLE_DATE } };
}

/** Mengubah [1] di dalam teks menjadi tautan ke daftar sumber */
const withSources = (text: string) =>
  text.split(/(\[\d+\])/).map((part, i) => {
    const number = part.match(/^\[(\d+)\]$/)?.[1];
    return number ? (
      <a key={i} href={`#sumber-${number}`} aria-label={`Sumber ${number}`} className='px-0.5 text-sm text-pink-700 underline-offset-2 hover:underline'>[{number}]</a>
    ) : part;
  });

export default async function ArticlePage({ params }: Props) {
  const article = await find(params);
  if (!article) notFound();
  const path = `/blog/${article.slug}`;
  const publisher = { '@type': 'Organization', name: SITE_NAME, url: SITE_URL };
  const more = ARTICLES.filter((item) => item !== article).sort((a, b) => Number(b.topic === article.topic) - Number(a.topic === article.topic)).slice(0, 3);

  return (
    <div className={siteFont}>
      <JsonLd data={breadcrumbs([['Beranda', '/'], ['Artikel', '/blog'], [article.title, path]])} />
      <JsonLd
        data={{
          '@context': 'https://schema.org', '@type': 'Article',
          headline: article.title, description: article.description, articleSection: article.topic, inLanguage: 'id-ID',
          datePublished: ARTICLE_DATE, image: `${SITE_URL}/og.jpg`, mainEntityOfPage: SITE_URL + path,
          author: publisher, publisher,
          citation: article.sources.map((source) => ({ '@type': 'CreativeWork', name: source.text, url: source.url })),
        }}
      />
      <Navbar />
      <main className='kertas-polos px-5 pb-20 pt-28 sm:px-8 lg:pb-28'>
        <article className='mx-auto max-w-2xl'>
          <p className='text-(--redup)'>
            <Link href='/blog' className='inline-flex min-h-11 items-center underline underline-offset-4 hover:text-(--tinta)'>Artikel</Link> / {article.topic}
          </p>
          <h1 className='judul mt-2 text-balance text-4xl leading-[1.1] sm:text-5xl'>{article.title}</h1>
          <p className='mt-4 text-sm text-(--redup)'>
            <time dateTime={ARTICLE_DATE}>{new Date(ARTICLE_DATE).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}</time>, {readingMinutes(article)} menit baca
          </p>
          <p className='mt-7 text-lg font-semibold leading-relaxed'>{article.short}</p>

          {article.sections.map((section) => (
            <section key={section.title} className='mt-10'>
              <h2 className='judul text-balance text-2xl leading-tight sm:text-3xl'>{section.title}</h2>
              {section.text.map((text) => <p key={text} className='mt-4 text-[1.0625rem] leading-[1.75]'>{withSources(text)}</p>)}
            </section>
          ))}

          <section className='mt-14'>
            <h2 className='judul text-2xl leading-tight'>Mau baca lebih jauh?</h2>
            <p className='mt-2 text-sm text-(--redup)'>Ini penelitian dan buku yang kami pakai buat tulisan ini.</p>
            <ol className='mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-(--redup)'>
              {article.sources.map((source, i) => (
                <li key={source.url} id={`sumber-${i + 1}`} className='scroll-mt-28 target:text-(--tinta)'>
                  {source.text}{' '}
                  <a href={source.url} target='_blank' rel='noopener noreferrer' className='break-words text-pink-700 underline underline-offset-2'>{source.url.replace('https://', '')}</a>
                </li>
              ))}
            </ol>
          </section>

          <p className='garis-atas mt-14 pt-8 leading-relaxed'>
            Lagi nyiapin hari besarnya? <Link href='/undangan/pernikahan' className='font-semibold text-pink-700 underline underline-offset-4'>Bikin undangan digitalnya di sini</Link>, coba dulu gratis.
          </p>
        </article>

        <section className='mx-auto mt-14 max-w-2xl'>
          <h2 className='judul text-2xl leading-tight'>Baca juga</h2>
          <ul className='baris mt-3'>
            {more.map((item) => (
              <li key={item.slug}>
                <Link href={`/blog/${item.slug}`} className='block py-4 font-semibold underline-offset-4 hover:underline'>{item.title}</Link>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
}
