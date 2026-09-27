import { useState, useEffect } from 'react';

export interface VisualViewportState {
  height: number;
  offsetTop: number;
  isKeyboardOpen: boolean;
}

/**
 * Robust Visual Viewport hook for mobile browsers (Android Chrome/Brave & iOS Safari).
 * Tracks the visible viewport height, offset from top, and keyboard visibility.
 * Prevents the browser from scrolling the body or document during input focus.
 */
export function useVisualViewport(): VisualViewportState {
  const getViewportState = (): VisualViewportState => {
    if (typeof window === 'undefined') {
      return { height: 800, offsetTop: 0, isKeyboardOpen: false };
    }

    const vv = window.visualViewport;
    const winHeight = window.innerHeight;
    const height = vv ? Math.round(vv.height) : winHeight;
    const offsetTop = vv ? Math.round(vv.offsetTop) : 0;
    // Mobile keyboard opens when visual viewport height is substantially smaller than layout viewport
    const isKeyboardOpen = Boolean(vv && winHeight - vv.height > 120);

    return { height, offsetTop, isKeyboardOpen };
  };

  const [viewport, setViewport] = useState<VisualViewportState>(getViewportState);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const vv = window.visualViewport;

    const lockDocumentScroll = () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) {
        window.scrollTo(0, 0);
      }
      if (document.body.scrollTop !== 0) {
        document.body.scrollTop = 0;
      }
      if (document.documentElement.scrollTop !== 0) {
        document.documentElement.scrollTop = 0;
      }
    };

    const handleViewportChange = () => {
      lockDocumentScroll();

      const winHeight = window.innerHeight;
      const height = vv ? Math.round(vv.height) : winHeight;
      const offsetTop = vv ? Math.round(vv.offsetTop) : 0;
      const isKeyboardOpen = Boolean(vv && winHeight - vv.height > 120);

      setViewport({ height, offsetTop, isKeyboardOpen });
    };

    if (vv) {
      vv.addEventListener('resize', handleViewportChange);
      vv.addEventListener('scroll', handleViewportChange);
    }
    window.addEventListener('resize', handleViewportChange);
    window.addEventListener('scroll', lockDocumentScroll, { passive: true });

    // When an input/textarea is focused, prevent the browser from automatically scrolling the document
    const handleFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        requestAnimationFrame(() => {
          lockDocumentScroll();
          handleViewportChange();
        });
      }
    };

    document.addEventListener('focusin', handleFocusIn);

    return () => {
      if (vv) {
        vv.removeEventListener('resize', handleViewportChange);
        vv.removeEventListener('scroll', handleViewportChange);
      }
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('scroll', lockDocumentScroll);
      document.removeEventListener('focusin', handleFocusIn);
    };
  }, []);

  return viewport;
}
