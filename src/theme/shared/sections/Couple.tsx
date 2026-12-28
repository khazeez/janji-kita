'use client';
import { InvitationDataUser } from '@/types/interface';
import { Instagram } from 'lucide-react';
import type { CoupleClasses } from '../types';

export interface CoupleProps {
  data: InvitationDataUser;
  classes?: CoupleClasses;
}

const defaultMarqueePhotos = ['22', '31', '39', '53', '73', '81', '110'].map(
  (n) => `/images/opt/imam${n}-sm.webp`
);

export default function Couple({ data, classes = {} }: CoupleProps) {
  const userPhotos = (data.galleryPhotos || []).filter((p) => p && p.trim() !== '');
  const source = userPhotos.length > 0 ? userPhotos : defaultMarqueePhotos;
  // Ulangi sampai cukup lebar supaya marquee tidak menyisakan celah kosong
  const photos = Array.from(
    { length: Math.max(source.length, 7) },
    (_, i) => source[i % source.length]
  );

  return (
    <div className={`relative py-16 bg-transparent mx-2 ${classes.container || ''}`}>
      {/* Marquee */}
      <div className='relative overflow-hidden mb-12'>
        <div className={`absolute left-0 top-0 bottom-0 w-32 z-10 pointer-events-none ${classes.marqueeOverlayLeft || ''}`}>
          <div className='w-full h-full bg-gradient-to-r from-black/60 via-black/20 to-transparent' />
        </div>
        <div className={`absolute right-0 top-0 bottom-0 w-32 z-10 pointer-events-none ${classes.marqueeOverlayRight || ''}`}>
          <div className='w-full h-full bg-gradient-to-l from-black/60 via-black/20 to-transparent' />
        </div>
        <div className={`flex w-max gap-0 animate-[scroll_30s_linear_infinite] hover:[animation-play-state:paused] ${classes.marquee || ''}`}>
          {[...photos, ...photos].map((photo, index) => (
            <div key={index} className={`flex-shrink-0 w-20 h-30 border-2 border-white overflow-hidden shadow-lg ${classes.marqueeImage || ''}`}>
              <img src={photo} alt='' loading='lazy' decoding='async' className='w-full h-full object-cover' />
            </div>
          ))}
        </div>
      </div>

      <div className={`py-20 px-2 space-y-12 backdrop-blur-xs text-white ${classes.container || ''}`}>
        {/* Groom */}
        <div className='w-full'>
          <div className='groom flex items-start gap-4 justify-start'>
            <div className='flex-shrink-0'>
              <img src={data.groomPhotoUrl || '/images/groom.webp'} alt={data.groomNickName} loading='lazy' decoding='async' className={`w-68 h-88 border-4 border-b-30 border-white object-cover shadow-xl ${classes.groomPhoto || ''}`} />
            </div>
            <div className='flex'>
              <p className={`text-5xl font-bold ml-8 text-white tracking-widest font-brown-sugar whitespace-nowrap origin-left rotate-90 ${classes.groomRole || ''}`}>THE GROOM</p>
            </div>
          </div>
          <div className='detail text-left mt-4'>
            <h2 className={`text-xl font-amalfi mb-2 text-white ${classes.groomName || ''}`}>{data.groomFullName}</h2>
            {data.groomParentName && <p className={`text-sm mt-2 ${classes.groomParent || ''}`}>Putra dari {data.groomParentName}</p>}
            {data.groomInstagram && (
              <a href={`https://instagram.com/${data.groomInstagram.replace('@', '')}`} target='_blank' rel='noopener noreferrer' className={`inline-flex items-center gap-2 mt-2 text-sm hover:text-gray-300 transition-colors ${classes.groomInstagram || ''}`}>
                <Instagram size={16} />
                <span>{data.groomInstagram}</span>
              </a>
            )}
          </div>
        </div>

        {/* Divider */}
        <div className={`flex items-center justify-center ${classes.divider || ''}`}>
          <div className='h-px bg-gray-300 w-24' />
          <span className={`mx-4 text-2xl font-brown-sugar ${classes.dividerIcon || ''}`}>&</span>
          <div className='h-px bg-gray-300 w-24' />
        </div>

        {/* Bride */}
        <div className='w-full'>
          <div className='bride flex items-start gap-4 justify-end'>
            <div className='flex'>
              <p className={`text-5xl font-bold mr-8 text-white tracking-widest font-brown-sugar whitespace-nowrap origin-right -rotate-90 ${classes.brideRole || ''}`}>THE BRIDE</p>
            </div>
            <div className='flex-shrink-0'>
              <img src={data.bridePhotoUrl || '/images/bride.webp'} alt={data.brideNickName} loading='lazy' decoding='async' className={`w-68 h-88 border-4 border-b-30 border-white object-cover shadow-xl ${classes.bridePhoto || ''}`} />
            </div>
          </div>
          <div className='detail text-right mt-4'>
            <h2 className={`text-xl font-amalfi mb-2 text-white ${classes.brideName || ''}`}>{data.brideFullName}</h2>
            {data.brideParentName && <p className={`text-sm mt-2 ${classes.brideParent || ''}`}>Putri dari {data.brideParentName}</p>}
            {data.brideInstagram && (
              <a href={`https://instagram.com/${data.brideInstagram.replace('@', '')}`} target='_blank' rel='noopener noreferrer' className={`inline-flex items-center gap-2 mt-2 text-sm hover:text-gray-300 transition-colors ${classes.brideInstagram || ''}`}>
                <Instagram size={16} />
                <span>{data.brideInstagram}</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
