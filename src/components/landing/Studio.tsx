import DemoStudio from './DemoStudio';
import SectionHead from './SectionHead';

export default function Studio() {
  return (
    <section id='studio' className='menyusul kertas-polos scroll-mt-16 overflow-hidden px-5 py-16 sm:px-8 lg:py-24'>
      <div className='mx-auto max-w-6xl'>
        <SectionHead title={<>Geser, ganti, <span className='stabilo'>suka-suka kamu</span></>}>Nggak perlu jago desain. Kalau bisa bikin story, pasti bisa bikin ini.</SectionHead>
        <DemoStudio />
      </div>
    </section>
  );
}
