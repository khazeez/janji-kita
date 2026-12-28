import ThemeBrowser from '@/components/catalogue/ThemeBrowser';

export default async function Catalogue({ searchParams }: { searchParams: Promise<{ gaya?: string | string[] }> }) {
  const { gaya } = await searchParams;
  const segment = typeof gaya === 'string' ? gaya : '';
  return (
    <div className='mx-auto max-w-6xl'>
      <h1 className='judul text-balance text-5xl leading-[1.05] sm:text-7xl'>Mau undangan yang seperti apa?</h1>
      <p className='mb-10 mt-4 max-w-xl text-lg leading-relaxed text-[#6b5566]'>
        Ada yang terbuka seperti tirai panggung, ada yang mengajak tamu main gim dulu. Buka satu dan coba sendiri.
      </p>
      <ThemeBrowser key={segment} light basePath='/catalogue' initialSegment={segment} />
    </div>
  );
}
