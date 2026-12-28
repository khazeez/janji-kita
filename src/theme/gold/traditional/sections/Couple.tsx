'use client';

import { InvitationDataUser } from '@/types/interface';
import { Instagram } from 'lucide-react';
import type { InvitationView } from '@/lib/invitation';

export interface Props {
  data: InvitationDataUser;
  view: InvitationView;
}

interface PersonProps {
  name: string;
  photo?: string;
  parent?: string;
  parentPrefix: string;
  instagram?: string;
}

function Person({ name, photo, parent, parentPrefix, instagram }: PersonProps) {
  return (
    <div className='text-center space-y-4'>
      {photo && (
        <div className='w-32 h-32 mx-auto rounded-full overflow-hidden border-3 border-[#c9a96e] shadow-md'>
          <img src={photo} alt='' className='w-full h-full object-cover' />
        </div>
      )}
      <div>
        <h3 className='text-xl font-serif text-[#3d2b1f]'>{name}</h3>
        {parent && <p className='text-sm text-[#6b5b4e] mt-1'>{parentPrefix} {parent}</p>}
        {instagram && (
          <a href={`https://instagram.com/${instagram.replace('@', '')}`} target='_blank' rel='noopener noreferrer' className='inline-flex items-center gap-1 text-xs text-[#c9a96e] hover:text-[#b8954d] mt-2'>
            <Instagram size={14} /> {instagram}
          </a>
        )}
      </div>
    </div>
  );
}

export default function Couple({ data, view }: Props) {
  if (!view.isWedding && !data.groomPhotoUrl && !data.groomParentName && !data.groomInstagram) return null;

  return (
    <section className='relative bg-white px-8 py-16'>
      <div className='max-w-sm mx-auto space-y-12'>
        <div className='text-center space-y-3'>
          <h2 className='text-2xl font-serif text-[#3d2b1f]'>{view.isWedding ? 'Kedua Mempelai' : view.info.personLabel}</h2>
          <div className='w-12 h-0.5 bg-[#c9a96e] mx-auto' />
        </div>

        <Person
          name={data.groomFullName || data.groomNickName}
          photo={data.groomPhotoUrl || (view.samplePhotos ? '/images/groom.webp' : '')}
          parent={data.groomParentName}
          parentPrefix={view.isWedding ? 'Putra dari' : 'Putra/putri dari'}
          instagram={data.groomInstagram}
        />

        {view.isWedding && (
          <>
            <div className='flex items-center justify-center gap-4'>
              <div className='h-px flex-1 bg-[#c9a96e]' />
              <div className='w-10 h-10 rounded-full border-2 border-[#c9a96e] flex items-center justify-center text-[#c9a96e] font-serif text-lg italic'>&</div>
              <div className='h-px flex-1 bg-[#c9a96e]' />
            </div>
            <Person
              name={data.brideFullName || data.brideNickName}
              photo={data.bridePhotoUrl || (view.samplePhotos ? '/images/bride.webp' : '')}
              parent={data.brideParentName}
              parentPrefix='Putri dari'
              instagram={data.brideInstagram}
            />
          </>
        )}
      </div>
    </section>
  );
}
