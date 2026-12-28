'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Music, VolumeX } from 'lucide-react';

import {
  Cover,
  Couple,
  Gift,
  Event,
  Introduction,
  Quotes,
  Thanks,
  RSVP,
  Gallery,
} from '@/theme/gold/traditional/sections';

import SplashScreen from '@/components/ui/SplashScreen';
import GuestChat from '@/theme/kit/GuestChat';
import { AllInvitationData } from '@/types/interface';
import { getInvitationView } from '@/lib/invitation';

import './main.css';

type Phase = 'cover' | 'splash' | 'main';

interface Props {
  data: AllInvitationData;
  isEditorMode?: boolean;
  /** Langsung ke isi undangan tanpa halaman pembuka */
  startOpen?: boolean;
}

export default function AdatDesign({ data, isEditorMode = false, startOpen = false }: Props) {
  const [phase, setPhase] = useState<Phase>(startOpen ? 'main' : 'cover');
  const [isPlaying, setIsPlaying] = useState(false);
  const [guestName, setGuestName] = useState('');
  const view = useMemo(() => getInvitationView(data), [data]);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const name = params.get('to');
    if (name) setGuestName(name);
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    isPlaying ? audio.play().catch(() => {}) : audio.pause();
  }, [isPlaying, data.invitationDataUser.audioUrl]);

  return (
    <div className={isEditorMode ? 'h-full overflow-y-auto scrollbar-hide' : 'min-h-screen flex justify-center'}>
      <div className={`relative w-full max-w-[360px] bg-white shadow-xl ${isEditorMode ? 'min-h-full' : 'min-h-screen'}`}>
        {!startOpen && <Cover
          view={view}
          guestName={guestName}
          bridePhoto={data.invitationDataUser.bridePhotoUrl}
          groomPhoto={data.invitationDataUser.groomPhotoUrl}
          onOpen={() => {
            setIsPlaying(true);
            setPhase('splash');
          }}
        />}

        {phase === 'splash' && (
          <div className='absolute inset-0 z-40'>
            <SplashScreen salam={view.info.salam} onComplete={() => setPhase('main')} />
          </div>
        )}

        {phase === 'main' && (
          <div className='relative z-10'>
            <Introduction view={view} />
            <Couple data={data.invitationDataUser} view={view} />
            <div data-bagian='gallery'><Gallery photos={view.photos} /></div>
            <div data-bagian='event'><Event view={view} /></div>
            <div data-bagian='gift'><Gift data={data.invitationGift} view={view} /></div>
            {view.isWedding && <Quotes />}
            <Thanks view={view} />
            <RSVP />
          </div>
        )}

        {phase === 'main' && (
          <GuestChat invitationId={data.invitationId} isDemo={view.isSample || isEditorMode} guestName={guestName} />
        )}

        {phase === 'main' && (
          <button
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? 'Matikan musik' : 'Putar musik'}
            className='fixed bottom-6 right-4 z-50 w-10 h-10 rounded-full bg-[#c9a96e] text-white flex items-center justify-center shadow-lg'
          >
            {isPlaying ? <Music size={18} className='animate-pulse' /> : <VolumeX size={18} />}
          </button>
        )}

        <audio ref={audioRef} src={data.invitationDataUser.audioUrl || '/audio/anugerah-terindah.mp3'} preload='none' loop />
      </div>
    </div>
  );
}
