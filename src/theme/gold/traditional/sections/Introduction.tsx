'use client';

import type { InvitationView } from '@/lib/invitation';

export default function Introduction({ view }: { view: InvitationView }) {
  return (
    <section className='relative bg-[#f5f0e8] px-8 py-16 text-center'>
      <div className='traditional-ornament absolute inset-0 opacity-10' />
      <div className='relative z-10 max-w-sm mx-auto space-y-6'>
        <p className='text-3xl font-serif text-[#3d2b1f] break-words'>{view.title}</p>
        <div className='w-16 h-0.5 bg-[#c9a96e] mx-auto' />
        <h2 className='text-2xl font-serif text-[#3d2b1f]'>{view.info.salam ? "Assalamu'alaikum Wr. Wb." : 'Salam hangat,'}</h2>
        <p className='text-sm text-[#6b5b4e] leading-relaxed'>
          {view.isWedding
            ? 'Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan acara pernikahan putra-putri kami. Merupakan suatu kehormatan dan kebahagiaan apabila Bapak/Ibu/Saudara/i berkenan hadir untuk memberikan doa restu.'
            : `Kami mengundang Bapak/Ibu/Saudara/i untuk hadir di ${view.title}. Merupakan suatu kehormatan dan kebahagiaan apabila Anda berkenan hadir.`}
        </p>
        <div className='w-16 h-0.5 bg-[#c9a96e] mx-auto' />
      </div>
    </section>
  );
}
