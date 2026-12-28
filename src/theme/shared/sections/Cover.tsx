import { useState, useEffect, type ReactNode } from 'react';
import { MailOpen } from 'lucide-react';
import type { InvitationView } from '@/lib/invitation';
import type { CoverClasses } from '../types';

export interface CoverProps {
  guestName?: string;
  isOpen: boolean;
  onOpen: () => void;
  /** Foto latar; kosong = pakai warna latar sesuai jenis acara */
  photo?: string;
  view: InvitationView;
  children?: ReactNode;
  classes?: CoverClasses;
}

export default function Cover({ guestName, isOpen, onOpen, photo, view, children, classes = {} }: CoverProps) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!photo) return setLoaded(true);
    const img = new Image();
    img.onload = () => setLoaded(true);
    img.src = photo;
  }, [photo]);

  return (
    <div
      className={`absolute inset-0 z-50 flex items-center justify-center overflow-hidden transition-all duration-700 ease-out ${isOpen ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 pointer-events-auto'} ${classes.container || ''}`}
    >
      {children ? (
        children
      ) : (
        <>
          <div className={classes.overlay || 'absolute inset-0'}>
            {photo ? (
              <img
                src={photo}
                alt=''
                fetchPriority='high'
                className={`w-full h-full object-cover object-center brightness-75 scale-105 animate-slow-zoom ${classes.image || ''}`}
              />
            ) : (
              <div className='w-full h-full' style={{ background: view.info.background }} />
            )}
            <div className={classes.gradient || 'absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black via-black/80 to-transparent'} />
          </div>

          <div className={`relative z-10 flex flex-col items-center justify-between h-full w-full pb-10 px-8 ${classes.content || ''}`}>
            <div className='text-center text-white pt-6'>
              <h1 className={classes.title || 'flex items-center justify-center'}>
                <span className='sr-only'>{view.title}</span>
                <span aria-hidden='true' className='text-9xl font-madelyn leading-none'>{view.initials[0]}</span>
                {view.initials[1] && (
                  <span aria-hidden='true' className='text-6xl font-rumble-brave leading-none'>{view.initials[1]}</span>
                )}
              </h1>
            </div>

            <div className='text-center text-white animate-fadeUp'>
              {!view.isWedding && <p className='mb-8 text-2xl font-semibold break-words'>{view.title}</p>}
              {guestName && (
                <div className='mb-8 animate-fadeIn' style={{ animationDelay: '1s', animationFillMode: 'backwards' }}>
                  <p className={classes.guestName || 'text-sm italic'}>Kepada Yth.</p>
                  <p className={classes.guestName || 'text-sm italic'}>Bapak/Ibu/Saudara/i</p>
                  <p className='text-lg font-semibold mt-1'>{guestName}</p>
                </div>
              )}

              <button
                onClick={onOpen}
                className={`relative px-6 py-3 border border-white rounded-full text-white overflow-hidden hover:scale-105 active:scale-95 transition-transform duration-200 ${classes.button || ''}`}
              >
                <span className={`relative z-10 flex items-center gap-2 ${classes.buttonIcon || ''}`}>
                  <MailOpen size={18} />
                  Buka Undangan
                </span>
              </button>
            </div>

            <div className='h-12' />
          </div>

          {!loaded && (
            <div className={`absolute bottom-6 text-white text-xs animate-fadeIn ${classes.loading || ''}`}>
              Memuat...
            </div>
          )}
        </>
      )}
    </div>
  );
}
