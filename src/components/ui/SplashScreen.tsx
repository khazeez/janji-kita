import { useState, useEffect } from 'react';
import { Courier_Prime } from 'next/font/google';

const courier = Courier_Prime({
  weight: '400',
  style: 'italic',
  subsets: ['latin'],
  preload: false,
});

interface SplashScreenProps {
  onComplete?: () => void;
  /** Pakai salam pembuka islami */
  salam?: boolean;
}

const SplashScreen = ({ onComplete, salam = true }: SplashScreenProps) => {
  const texts = [
    salam ? 'السلام عليكم ورحمة الله وبركاته' : 'Halo! Ada undangan untuk Anda',
    'Dengan penuh hormat, kami ingin menghadirkanmu dalam kebahagiaan kami',
  ];

  const [currentLine, setCurrentLine] = useState(0);
  const [currentChar, setCurrentChar] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [showCursor, setShowCursor] = useState(true);
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [isSliding, setIsSliding] = useState(false);

  useEffect(() => {
    const typingSpeed = 80;
    const fullText = texts[currentLine];

    if (currentChar <= fullText.length) {
      const timer = setTimeout(() => {
        setDisplayText(fullText.substring(0, currentChar));
        setCurrentChar(currentChar + 1);
      }, typingSpeed);
      return () => clearTimeout(timer);
    } else {
      const timer = setTimeout(() => {
        setShowCursor(false);

        if (currentLine === 0) {
          const fadeTimer = setTimeout(() => {
            setIsFadingOut(true);

            const nextLineTimer = setTimeout(() => {
              setIsFadingOut(false);
              setCurrentLine(1);
              setCurrentChar(0);
              setDisplayText('');
              setShowCursor(true);
            }, 800);
            return () => clearTimeout(nextLineTimer);
          }, 1000);
          return () => clearTimeout(fadeTimer);
        } else {
          const finalFadeTimer = setTimeout(() => {
            setIsFadingOut(true);

            const slideTimer = setTimeout(() => {
              setIsSliding(true);

              const completeTimer = setTimeout(() => {
                if (onComplete) onComplete();
              }, 1000);

              return () => clearTimeout(completeTimer);
            }, 800);

            return () => clearTimeout(slideTimer);
          }, 1500);
          return () => clearTimeout(finalFadeTimer);
        }
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [currentChar, currentLine, onComplete]);

  return (
    <div
      className={`
        ${courier.className} relative min-h-[var(--screen,100dvh)] bg-black flex items-center justify-center text-[#f0f0f0]
        transition-all duration-[1200ms] ease-in-out origin-bottom
        ${
          isSliding
            ? 'scale-y-0 -translate-y-full opacity-0'
            : 'scale-y-100 translate-y-0 opacity-100'
        }
      `}
      style={{
        transformOrigin: 'bottom center',
      }}
    >
      <div className='text-center p-10 max-w-[400px]'>
        <div
          className={`
            text-sm leading-relaxed italic min-h-[1.5em] mb-8
            transition-opacity duration-[500ms]
            ${isFadingOut ? 'opacity-0' : 'opacity-100'}
          `}
        >
          {displayText}
          {showCursor && (
            <span className='inline-block w-[3px] h-[1em] bg-white ml-[2px] align-text-bottom animate-blink' />
          )}
        </div>
      </div>

      <button
        type='button'
        onClick={() => onComplete?.()}
        className='absolute bottom-10 left-1/2 -translate-x-1/2 min-h-11 px-5 rounded-full border border-white/30 text-sm text-white/80 hover:text-white hover:border-white transition-colors'
      >
        Lewati
      </button>

      <style jsx>{`
        @keyframes blink {
          0%,
          50% {
            opacity: 1;
          }
          51%,
          100% {
            opacity: 0;
          }
        }
        .animate-blink {
          animation: blink 0.7s infinite;
        }
      `}</style>
    </div>
  );
};

export default SplashScreen;
