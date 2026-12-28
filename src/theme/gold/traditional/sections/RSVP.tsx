import { OpenRsvpButton } from '@/theme/kit/GuestChat';

export default function RSVP() {
  return (
    <section className='relative bg-white px-6 py-16 text-center space-y-6' id='rsvp'>
      <div className='space-y-3'>
        <h2 className='text-2xl font-serif text-[#3d2b1f]'>Konfirmasi Kehadiran</h2>
        <div className='w-12 h-0.5 bg-[#c9a96e] mx-auto' />
      </div>
      <OpenRsvpButton className='inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#80602a] px-6 text-sm font-medium text-white hover:bg-[#6b5023]' />
    </section>
  );
}
