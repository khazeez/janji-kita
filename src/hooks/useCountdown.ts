'use client';

import { useEffect, useState } from 'react';

export function useCountdown(target?: string) {
  const [now, setNow] = useState(0); // 0 sampai terpasang, supaya hasil server dan browser sama
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const diff = now ? Math.max(0, (new Date(target || '').getTime() || 0) - now) : 0;
  return {
    Hari: Math.floor(diff / 86400000),
    Jam: Math.floor(diff / 3600000) % 24,
    Menit: Math.floor(diff / 60000) % 60,
    Detik: Math.floor(diff / 1000) % 60,
  };
}
