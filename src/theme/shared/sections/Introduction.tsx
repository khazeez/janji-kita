'use client';
import { useState, useEffect } from 'react';
import type { InvitationView } from '@/lib/invitation';
import { formatEventDate } from '@/lib/eventTime';
import type { IntroductionClasses } from '../types';

export interface IntroductionProps {
  view: InvitationView;
  children?: React.ReactNode;
  classes?: IntroductionClasses;
}

export default function Introduction({ view, children, classes = {} }: IntroductionProps) {
  const firstEvent = view.events[0];
  const startTime = firstEvent?.startTime;
  const date = (startTime && formatEventDate(startTime)) || 'Tanggal belum ditentukan';

  const [timeLeft, setTimeLeft] = useState({
    days: 0, hours: 0, minutes: 0, seconds: 0,
  });

  useEffect(() => {
    if (!startTime) return;
    const target = new Date(startTime).getTime();
    const updateCountdown = () => {
      const now = Date.now();
      const diff = target - now;
      if (isNaN(target)) return;
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      } else {
        setTimeLeft({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / (1000 * 60)) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      }
    };
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [startTime]);

  return (
    <div className={`relative min-h-[var(--screen,100dvh)] flex flex-col justify-center items-center text-center text-white overflow-hidden ${view.photos.length > 0 || view.samplePhotos ? 'mt-80' : ''} ${classes.container || ''}`}>
      {children || (
        <>
          <p className={`text-sm tracking-widest ${classes.label || ''}`}>{view.label}</p>

          <h1 className={`${view.isWedding ? 'text-6xl' : 'text-5xl'} font-brown-sugar px-6 break-words max-w-full ${classes.names || ''}`}>
            {view.title}
          </h1>

          <p className={`text-sm tracking-widest mb-20 ${classes.date || ''}`}>{date}</p>

          <p className={`text-sm tracking-widest ${classes.sectionTitle || ''}`}>{view.isWedding ? 'SAVE THE DATE' : 'MENUJU HARI ACARA'}</p>
          <div className={`flex justify-center gap-3 sm:gap-4 mt-2 animate-fadeIn ${classes.countdownContainer || ''}`}>
            {[
              { label: 'Hari', value: timeLeft.days },
              { label: 'Jam', value: timeLeft.hours },
              { label: 'Menit', value: timeLeft.minutes },
              { label: 'Detik', value: timeLeft.seconds },
            ].map((item) => (
              <div
                key={item.label}
                className={`text-center px-3 border border-white rounded-md bg-white/10 backdrop-blur-md shadow-inner ${classes.countdownBox || ''}`}
              >
                <p className={`text-2xl font-semibold text-white ${classes.countdownValue || ''}`}>{item.value}</p>
                <p className={`text-[10px] uppercase tracking-widest text-white ${classes.countdownLabel || ''}`}>{item.label}</p>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
