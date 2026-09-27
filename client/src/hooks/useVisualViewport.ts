import { useState, useEffect } from 'react';

/**
 * Returns the current visual viewport height in pixels.
 * On mobile, this shrinks when the soft keyboard is open.
 * Falls back to window.innerHeight when Visual Viewport API is unavailable.
 */
export function useVisualViewport(): number {
  const getHeight = () =>
    window.visualViewport?.height ?? window.innerHeight;

  const [height, setHeight] = useState<number>(getHeight);

  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    const onResize = () => setHeight(vv.height);
    const onScroll = () => setHeight(vv.height);

    vv.addEventListener('resize', onResize);
    vv.addEventListener('scroll', onScroll);

    return () => {
      vv.removeEventListener('resize', onResize);
      vv.removeEventListener('scroll', onScroll);
    };
  }, []);

  return height;
}
