import { useEffect, useState } from 'react';

/** Ruang yang tersisa di atas papan ketik HP. undefined = papan ketik tertutup. */
export function useVisibleHeight() {
  const [area, setArea] = useState<{ height: number; top: number }>();
  useEffect(() => {
    const view = window.visualViewport;
    if (!view) return;
    const update = () => {
      const isTyping = view.scale < 1.05 && window.innerHeight - view.height > 120;
      setArea(isTyping ? { height: Math.round(view.height), top: Math.round(view.offsetTop) } : undefined);
    };
    view.addEventListener('resize', update);
    view.addEventListener('scroll', update);
    return () => {
      view.removeEventListener('resize', update);
      view.removeEventListener('scroll', update);
    };
  }, []);
  return area;
}
