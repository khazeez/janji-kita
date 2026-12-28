'use client';
import { InvitationDataUser } from '@/types/interface';
import { Instagram } from 'lucide-react';
import type { InvitationView } from '@/lib/invitation';
import type { CoupleClasses } from '../types';

export interface CoupleProps {
  data: InvitationDataUser;
  view: InvitationView;
  classes?: CoupleClasses;
}

const samplePhotos = ['22', '31', '39', '53', '73', '81', '110'].map((n) => `/images/opt/imam${n}-sm.webp`);

interface PersonProps {
  /** Tulisan besar di samping foto */
  role: string;
  name: string;
  photo?: string;
  parent?: string;
  parentPrefix: string;
  instagram?: string;
  side: 'left' | 'right';
  classes: { photo?: string; role?: string; name?: string; parent?: string; instagram?: string };
}

function Person({ role, name, photo, parent, parentPrefix, instagram, side, classes }: PersonProps) {
  const isLeft = side === 'left';
  const roleText = 'text-white font-bold tracking-widest font-brown-sugar';
  return (
    <div className='w-full'>
      {photo ? (
        <div className={`flex items-start gap-4 ${isLeft ? 'justify-start' : 'flex-row-reverse justify-start'}`}>
          <div className='flex-shrink-0'>
            <img src={photo} alt={name} loading='lazy' decoding='async' className={`w-68 h-88 border-4 border-b-30 border-white object-cover shadow-xl ${classes.photo || ''}`} />
          </div>
          <div className='flex'>
            <p className={`text-5xl whitespace-nowrap ${roleText} ${isLeft ? 'ml-8 origin-left rotate-90' : 'mr-8 origin-right -rotate-90'} ${classes.role || ''}`}>{role}</p>
          </div>
        </div>
      ) : (
        <p className={`text-2xl ${roleText} ${isLeft ? 'text-left' : 'text-right'}`}>{role}</p>
      )}
      <div className={`mt-4 ${isLeft ? 'text-left' : 'text-right'}`}>
        <h2 className={`text-xl font-amalfi mb-2 text-white ${classes.name || ''}`}>{name}</h2>
        {parent && <p className={`text-sm mt-2 ${classes.parent || ''}`}>{parentPrefix} {parent}</p>}
        {instagram && (
          <a href={`https://instagram.com/${instagram.replace('@', '')}`} target='_blank' rel='noopener noreferrer' className={`inline-flex items-center gap-2 mt-2 text-sm hover:text-gray-300 transition-colors ${classes.instagram || ''}`}>
            <Instagram size={16} />
            <span>{instagram}</span>
          </a>
        )}
      </div>
    </div>
  );
}

export default function Couple({ data, view, classes = {} }: CoupleProps) {
  const source = view.photos.length > 0 ? view.photos : view.samplePhotos ? samplePhotos : [];
  // Ulangi sampai cukup lebar supaya marquee tidak menyisakan celah kosong
  const photos = source.length
    ? Array.from({ length: Math.max(source.length, 7) }, (_, i) => source[i % source.length])
    : [];
  const showPeople = view.isWedding || !!(data.groomPhotoUrl || data.groomParentName || data.groomInstagram);
  if (!showPeople && photos.length === 0) return null;

  return (
    <div className={`relative py-16 bg-transparent mx-2 ${classes.container || ''}`}>
      {photos.length > 0 && (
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
      )}

      {showPeople && (
        <div className={`py-20 px-2 space-y-12 backdrop-blur-xs text-white ${classes.container || ''}`}>
          <Person
            side='left'
            role={view.isWedding ? 'THE GROOM' : view.info.personLabel.toUpperCase()}
            name={data.groomFullName || data.groomNickName}
            photo={data.groomPhotoUrl || (view.samplePhotos ? '/images/groom.webp' : '')}
            parent={data.groomParentName}
            parentPrefix={view.isWedding ? 'Putra dari' : 'Putra/putri dari'}
            instagram={data.groomInstagram}
            classes={{ photo: classes.groomPhoto, role: classes.groomRole, name: classes.groomName, parent: classes.groomParent, instagram: classes.groomInstagram }}
          />
          {view.isWedding && (
            <>
              <div className={`flex items-center justify-center ${classes.divider || ''}`}>
                <div className='h-px bg-gray-300 w-24' />
                <span className={`mx-4 text-2xl font-brown-sugar ${classes.dividerIcon || ''}`}>&</span>
                <div className='h-px bg-gray-300 w-24' />
              </div>
              <Person
                side='right'
                role='THE BRIDE'
                name={data.brideFullName || data.brideNickName}
                photo={data.bridePhotoUrl || (view.samplePhotos ? '/images/bride.webp' : '')}
                parent={data.brideParentName}
                parentPrefix='Putri dari'
                instagram={data.brideInstagram}
                classes={{ photo: classes.bridePhoto, role: classes.brideRole, name: classes.brideName, parent: classes.brideParent, instagram: classes.brideInstagram }}
              />
            </>
          )}
        </div>
      )}
    </div>
  );
}
