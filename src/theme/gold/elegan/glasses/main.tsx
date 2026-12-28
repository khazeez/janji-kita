'use client';

import React, { useEffect, useRef, useState, memo, useMemo } from 'react';
import { Music, VolumeX } from 'lucide-react';

import {
  Cover,
  Couple,
  Gift,
  Event,
  Introduction,
  Quotes,
  Thanks,
  Gallery,
} from '@/theme/shared';

import SplashScreen from '@/components/ui/SplashScreen';
import GuestChat from '@/theme/kit/GuestChat';
import { AllInvitationData } from '@/types/interface';
import { getInvitationView } from '@/lib/invitation';

type Phase = 'cover' | 'splash' | 'main';

const defaultBackgroundImages = [
  '/images/opt/imam81.webp',
  '/images/opt/imam22.webp',
  '/images/opt/imam53.webp',
  '/images/opt/imam73.webp',
];

interface Props {
  data: AllInvitationData;
  isEditorMode?: boolean;
  /** Langsung ke isi undangan tanpa halaman pembuka */
  startOpen?: boolean;
}

const MemoizedIntroduction = memo(Introduction);
const MemoizedQuotes = memo(Quotes);
const MemoizedCouple = memo(Couple);
const MemoizedGallery = memo(Gallery);
const MemoizedEvent = memo(Event);
const MemoizedGift = memo(Gift);
const MemoizedThanks = memo(Thanks);

export default function GlassesDesign({ data, isEditorMode = false, startOpen = false }: Props) {
  const [phase, setPhase] = useState<Phase>(startOpen ? 'main' : 'cover');
  const [isPlaying, setIsPlaying] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [currentImage, setCurrentImage] = useState(0);

  const view = useMemo(() => getInvitationView(data), [data]);
  const backgroundImages = view.photos.length > 0 ? view.photos : view.samplePhotos ? defaultBackgroundImages : [];

  const backgroundImagesRef = useRef(backgroundImages);
  backgroundImagesRef.current = backgroundImages;

  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const name = params.get('to');
    if (name) setGuestName(name);
  }, []);

  useEffect(() => {
    if (phase !== 'main') return;
    const timer = setInterval(() => {
      setCurrentImage((p) => (p + 1) % (backgroundImagesRef.current.length || 1));
    }, 6000);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    isPlaying ? audio.play().catch(() => {}) : audio.pause();
  }, [isPlaying, data.invitationDataUser.audioUrl]);

  return (
    <div
      className={isEditorMode ? 'h-full' : 'min-h-screen flex justify-center'}
    >
      <div className={`relative w-full max-w-[360px] overflow-hidden bg-black shadow-xl ${isEditorMode ? 'h-full' : 'h-dvh'}`}>
        {/* Background — only render current and next image */}
        {phase === 'main' && (
          <div className='absolute inset-0 z-0' style={{ background: view.info.background }}>
            {/* Gambar sebelumnya ikut dirender supaya crossfade-nya mulus */}
            {backgroundImages.map((img, i) => {
              const len = backgroundImages.length;
              const active = currentImage % len;
              const isNear =
                i === active ||
                i === (active + 1) % len ||
                i === (active - 1 + len) % len;
              if (!isNear) return null;
              return (
                <img
                  key={`${img}-${i}`}
                  src={img}
                  alt=''
                  decoding='async'
                  className={`
                    absolute inset-0 w-full h-full object-cover
                    transition-opacity duration-[2000ms]
                    ${i === active ? 'opacity-100' : 'opacity-0'}
                  `}
                />
              );
            })}
            <div className='absolute inset-0 bg-black/40' />
          </div>
        )}

        <Cover
          isOpen={phase !== 'cover'}
          guestName={guestName}
          photo={data.invitationDataUser.bridePhotoUrl || view.photos[0] || data.invitationDataUser.groomPhotoUrl || (view.samplePhotos ? '/images/opt/imam73.webp' : '')}
          view={view}
          onOpen={() => {
            setIsPlaying(true);
            setPhase('splash');
          }}
        />

        {phase === 'splash' && (
          <div className='absolute inset-0 z-40'>
            <SplashScreen salam={view.info.salam} onComplete={() => setPhase('main')} />
          </div>
        )}

        {phase === 'main' && (
          <div className='relative z-10 h-full overflow-x-hidden scrollbar-hide'>
            <MemoizedIntroduction view={view} />
            {view.isWedding && <MemoizedQuotes />}
            <MemoizedCouple data={data.invitationDataUser} view={view} />
            <div data-bagian='gallery'><MemoizedGallery view={view} /></div>
            <div data-bagian='event'><MemoizedEvent view={view} /></div>
            <div data-bagian='gift'><MemoizedGift data={data.invitationGift} view={view} /></div>
            <MemoizedThanks view={view} />
          </div>
        )}

        {phase === 'main' && (
          <GuestChat invitationId={data.invitationId} isDemo={view.isSample || isEditorMode} guestName={guestName} />
        )}

        {phase === 'main' && (
          <button
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Matikan musik' : 'Putar musik'}
            className='
              absolute bottom-6 right-4 z-50
              w-10 h-10 rounded-full
              border border-white
              flex items-center justify-center
              bg-black/40 backdrop-blur
            '
          >
            {isPlaying ? (
              <Music size={18} className='text-white animate-pulse' />
            ) : (
              <VolumeX size={18} className='text-white' />
            )}
          </button>
        )}

        <audio ref={audioRef} src={data.invitationDataUser.audioUrl || '/audio/anugerah-terindah.mp3'} preload='none' loop />
      </div>
    </div>
  );
}
