import Link from 'next/link';
import Navbar from '@/components/layout/navbar';
import Footer from '@/components/layout/footer';
import JsonLd from '@/components/seo/JsonLd';
import { ARTICLES, TOPICS, readingMinutes } from '@/lib/articles';
import { breadcrumbs, pageMetadata } from '@/lib/site';
import { siteFont } from '@/lib/siteFont';

export const metadata = pageMetadata({
  title: 'Artikel Pernikahan dan Hubungan | JanjiKita',
  description: 'Bacaan ringan soal pernikahan dan hubungan dari sisi psikologi, biologi, dan filsafat. Semua ditulis dari riset, lengkap dengan sumber yang bisa kamu cek.',
  path: '/blog',
});

export default function BlogPage() {
  return (
    <div className={siteFont}>
      <JsonLd data={breadcrumbs([['Beranda', '/'], ['Artikel', '/blog']])} />
      <Navbar />
      <main className='kertas-polos px-5 pb-20 pt-28 sm:px-8 lg:pb-28'>
        <div className='mx-auto max-w-6xl'>
          <h1 className='judul max-w-3xl text-balance text-4xl leading-[1.1] sm:text-5xl'>
            Bacaan buat yang mau <span className='stabilo'>hidup berdua</span>
          </h1>
          <p className='mt-5 max-w-xl text-lg leading-relaxed text-(--redup)'>Soal cinta, ragu, bertengkar, dan janji. Ditulis dari penelitian dan buku, sumbernya ada di bawah tiap artikel.</p>

          {TOPICS.map((topic) => (
            <section key={topic.name} aria-labelledby={`topik-${topic.name}`} className='mt-14 grid gap-x-10 gap-y-3 lg:grid-cols-[260px_minmax(0,1fr)]'>
              <div>
                <h2 id={`topik-${topic.name}`} className='judul text-3xl leading-tight'>{topic.name}</h2>
                <p className='mt-2 max-w-sm text-(--redup)'>{topic.text}</p>
              </div>
              <ul className='baris'>
                {ARTICLES.filter((article) => article.topic === topic.name).map((article) => (
                  <li key={article.slug}>
                    <Link href={`/blog/${article.slug}`} className='group block py-6'>
                      <h3 className='text-xl font-semibold leading-snug underline-offset-4 group-hover:underline'>{article.title}</h3>
                      <p className='mt-2 max-w-2xl leading-relaxed text-(--redup)'>{article.description}</p>
                      <p className='mt-2 text-sm text-(--redup)'>{readingMinutes(article)} menit baca</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
