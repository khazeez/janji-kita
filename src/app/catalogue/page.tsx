import ThemeBrowser from '@/components/catalogue/ThemeBrowser';

export default async function Catalogue({ searchParams }: { searchParams: Promise<{ gaya?: string | string[] }> }) {
  const { gaya } = await searchParams;
  const segment = typeof gaya === 'string' ? gaya : '';
  return (
    <div className='mx-auto max-w-6xl'>
      <h1 className='judul text-balance text-5xl leading-[1.05] sm:text-7xl'>Pilih yang <span className='stabilo'>kalian banget</span></h1>
      <p className='mb-10 mt-4 max-w-xl text-lg leading-relaxed text-(--redup)'>
        Ada yang dibuka seperti tirai panggung. Ada yang bikin tamu main gim dulu sebelum tahu alamatnya. Santai, buka saja semuanya.
      </p>
      <ThemeBrowser key={segment} light basePath='/catalogue' initialSegment={segment} />
    </div>
  );
}
