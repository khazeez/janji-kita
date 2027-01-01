'use client';

import { muatPembacaQr } from '@/lib/khususBrowser';
import { useEffect, useRef, useState } from 'react';

/** Kamera + jsQR, supaya jalan juga di Safari iPhone yang tidak punya BarcodeDetector. */
export default function QrScanner({ onCode }: { onCode: (code: string) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const onCodeRef = useRef(onCode);
  const [error, setError] = useState('');

  useEffect(() => {
    onCodeRef.current = onCode;
  }, [onCode]);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;

    (async () => {
      try {
        const { default: jsQR } = await muatPembacaQr();
        const media = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (stopped) {
          media.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = media;
        const video = videoRef.current!;
        video.srcObject = media;
        await video.play();

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
        const scan = () => {
          if (stopped) return;
          if (video.videoWidth) {
            const scale = Math.min(1, 640 / video.videoWidth);
            canvas.width = video.videoWidth * scale;
            canvas.height = video.videoHeight * scale;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const found = jsQR(image.data, image.width, image.height);
            if (found?.data) onCodeRef.current(found.data);
          }
          timer = setTimeout(scan, 200);
        };
        scan();
      } catch (err) {
        console.error('Camera error:', err);
        if (!stopped) {
          setError('Kamera tidak bisa dibuka. Izinkan akses kamera, atau cari nama tamu di bawah.');
        }
      }
    })();

    return () => {
      stopped = true;
      clearTimeout(timer);
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  if (error) return <p role='alert' className='p-4 rounded-2xl bg-yellow-500/10 text-yellow-300 text-sm'>{error}</p>;
  return (
    <video ref={videoRef} muted playsInline aria-label='Kamera pemindai QR'
      className='w-full aspect-square object-cover rounded-2xl bg-black' />
  );
}
