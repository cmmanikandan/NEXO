import React, { useEffect, useState, useRef } from 'react';
import rconnectLogoAsset from '../assets/rconnect-logo.png';
import { useAuthStore } from '../store/useAuthStore';
import { Lock } from 'lucide-react';

interface SplashScreenProps {
  onLoaded: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onLoaded }) => {
  const initAuth = useAuthStore((state) => state.initAuth);
  const [isExiting, setIsExiting] = useState(false);
  const dismissedRef = useRef(false);
  const onLoadedRef = useRef(onLoaded);

  useEffect(() => {
    onLoadedRef.current = onLoaded;
  }, [onLoaded]);

  useEffect(() => {
    let fallbackTimer: ReturnType<typeof setTimeout>;
    let exitTimer: ReturnType<typeof setTimeout>;

    const dismiss = () => {
      if (dismissedRef.current) return;
      dismissedRef.current = true;
      setIsExiting(true);
      exitTimer = setTimeout(() => {
        onLoadedRef.current();
      }, 250);
    };

    // Splash screen duration: 1.8s min ensures users can view branding and security notice
    fallbackTimer = setTimeout(() => {
      dismiss();
    }, 2200);

    const run = async () => {
      const minDisplayPromise = new Promise((resolve) => setTimeout(resolve, 1800));
      const authPromise = initAuth().catch((err) => {
        console.warn('Splash auth background warning:', err);
      });

      await Promise.all([
        minDisplayPromise,
        Promise.race([authPromise, new Promise((resolve) => setTimeout(resolve, 2200))]),
      ]);
      dismiss();
    };

    run();

    return () => {
      clearTimeout(fallbackTimer);
      clearTimeout(exitTimer);
    };
  }, [initAuth]);

  // Tap-to-enter skip handler for immediate user response
  const handleTapToEnter = () => {
    if (!dismissedRef.current) {
      dismissedRef.current = true;
      setIsExiting(true);
      setTimeout(() => {
        onLoadedRef.current();
      }, 100);
    }
  };

  return (
    <div
      onClick={handleTapToEnter}
      className={`fixed inset-0 z-50 flex flex-col justify-between items-center px-6 py-8 bg-[#FFFAF8] dark:bg-[#0F0F10] transition-opacity duration-300 select-none cursor-pointer ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Subtle warm ambient accent glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-88 sm:w-[420px] h-88 sm:h-[420px] rounded-full bg-[#FF5A36]/15 dark:bg-[#FF5A36]/20 blur-3xl pointer-events-none -z-10"
        aria-hidden="true"
      />

      {/* Top placeholder for balanced vertical layout */}
      <div className="w-full h-6" aria-hidden="true" />

      {/* Center Brand Presentation: Big Logo + Styled RCONNECT */}
      <div className="flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500 ease-out my-auto">
        {/* Big Official RC Monogram Logo */}
        <div className="relative mb-6 flex items-center justify-center">
          <img
            src={rconnectLogoAsset || '/rconnect-logo.png'}
            alt="RConnect Logo"
            className="h-28 sm:h-36 md:h-40 w-auto object-contain drop-shadow-xl transition-transform hover:scale-105"
            loading="eager"
          />
        </div>

        {/* Brand Name: RConnect with stylish modern typography */}
        <h1
          className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-none mb-2"
          style={{
            fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
            letterSpacing: '-0.03em',
          }}
        >
          <span className="text-[#FF5A36] font-black">R</span>
          <span className="text-[#171717] dark:text-[#F5F5F5] font-bold">Connect</span>
        </h1>

        {/* Primary Tagline in Elegant Cursive Font */}
        <p
          className="text-2xl sm:text-3xl font-bold tracking-wide text-[#FF5A36] dark:text-[#FF7A59] mt-1"
          style={{
            fontFamily: "'Caveat', 'Dancing Script', cursive, sans-serif",
          }}
        >
          Meet Random. Connect Real.
        </p>
      </div>

      {/* Bottom: Anonymous & Encrypted badge */}
      <div className="safe-bottom pb-4 sm:pb-6 flex flex-col items-center justify-center gap-1 animate-in fade-in duration-500 delay-200">
        <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-black/[0.04] dark:bg-white/[0.06] border border-black/10 dark:border-white/10 shadow-xs backdrop-blur-md">
          <Lock className="w-4 h-4 text-[#FF5A36] shrink-0" />
          <span className="text-xs sm:text-sm font-semibold tracking-wide text-[#737373] dark:text-[#A1A1AA]">
            Anonymous &amp; Encrypted
          </span>
        </div>
      </div>
    </div>
  );
};

export default SplashScreen;
