import React, { useEffect, useState, useRef } from 'react';
import { NexoLogo } from '../components/common/NexoLogo';
import { useAuthStore } from '../store/useAuthStore';
import { ShieldCheck } from 'lucide-react';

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
      }, 180);
    };

    // Hard ceiling: Splash screen will NEVER delay longer than 750ms
    fallbackTimer = setTimeout(() => {
      dismiss();
    }, 750);

    const run = async () => {
      // 450ms min presentation ensures smooth brand animation without annoying wait
      const minDisplayPromise = new Promise((resolve) => setTimeout(resolve, 450));
      const authPromise = initAuth().catch((err) => {
        console.warn('Splash auth background warning:', err);
      });

      // Dismiss as soon as both min animation time and auth finish (capped at 750ms)
      await Promise.all([
        minDisplayPromise,
        Promise.race([authPromise, new Promise((resolve) => setTimeout(resolve, 750))]),
      ]);
      dismiss();
    };

    run();

    return () => {
      clearTimeout(fallbackTimer);
      clearTimeout(exitTimer);
    };
  }, [initAuth]);

  // Tap-to-enter skip handler for immediate bypass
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
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between p-8 sm:p-10 bg-[#FAF8FC] dark:bg-[#0D0A10] transition-opacity duration-200 overflow-hidden select-none cursor-pointer ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Extremely subtle atmospheric purple & cyan ambient glow - no white, clean & premium */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] sm:w-[480px] h-[340px] sm:h-[480px] rounded-full bg-[#6B1E74]/15 dark:bg-[#6B1E74]/20 blur-[100px] pointer-events-none -z-10"
        aria-hidden="true"
      />
      <div
        className="absolute bottom-10 right-10 w-72 h-72 rounded-full bg-[#20C997]/5 dark:bg-[#20C997]/8 blur-[90px] pointer-events-none -z-10"
        aria-hidden="true"
      />

      {/* Top spacer to guarantee perfect vertical balance */}
      <div className="w-full safe-top" />

      {/* Center Brand Presentation */}
      <div className="flex flex-col items-center text-center my-auto relative animate-in fade-in duration-600 ease-out">
        {/* Orbital element & controlled logo glow */}
        <div className="relative flex items-center justify-center w-36 h-36 sm:w-44 sm:h-44 mb-6">
          {/* Subtle breathing purple glow directly behind the logo */}
          <div
            className="absolute w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#6B1E74]/35 dark:bg-[#6B1E74]/45 blur-2xl animate-pulse [animation-duration:3s]"
            aria-hidden="true"
          />

          {/* Thin slowly rotating circular orbital ring */}
          <div
            className="absolute inset-0 rounded-full border border-purple-200/50 dark:border-purple-800/35 animate-spin [animation-duration:22s] [animation-timing-function:linear]"
            aria-hidden="true"
          >
            {/* Subtle orbital node */}
            <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-[#B66CFF]/80 shadow-sm" />
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-1 h-1 rounded-full bg-[#20C997]/70" />
          </div>

          {/* Exact NEXO Logo emblem */}
          <div className="relative flex items-center justify-center">
            <NexoLogo size="xl" showWordmark={false} />
          </div>
        </div>

        {/* Brand Name - Solid brand color, no gradient */}
        <h1
          className="text-4xl sm:text-5xl font-black tracking-tight leading-none select-none text-[#5B1B66] dark:text-white mb-1"
          style={{ letterSpacing: '-0.04em' }}
        >
          NEXO
        </h1>

        {/* Tagline Pill Badge with different distinct colors for each word */}
        <div className="mt-3.5 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-purple-200/70 dark:border-purple-800/40 bg-purple-100/50 dark:bg-[#181120] text-[10.5px] sm:text-[11px] font-extrabold tracking-[0.18em] uppercase select-none shadow-sm transition-colors">
          <span className="w-1.5 h-1.5 rounded-full bg-[#20C997] animate-pulse" aria-hidden="true" />
          <div className="flex items-center gap-1.5">
            <span className="text-[#8B3FA3] dark:text-[#C084FC]">MEET</span>
            <span className="text-gray-300 dark:text-purple-800/80 font-bold">•</span>
            <span className="text-[#0D9488] dark:text-[#20C997]">CHAT</span>
            <span className="text-gray-300 dark:text-purple-800/80 font-bold">•</span>
            <span className="text-[#C026D3] dark:text-[#F472B6]">NEXT</span>
          </div>
        </div>
      </div>

      {/* Bottom Loading Dots & Security Indicator */}
      <div className="flex flex-col items-center gap-3.5 safe-bottom pb-2">
        {/* Three small loading dots in signature matching colors */}
        <div className="flex items-center gap-2" aria-label="Loading">
          <span className="w-2 h-2 rounded-full bg-[#8B3FA3] dark:bg-[#C084FC] animate-pulse [animation-duration:1.2s] [animation-delay:0s]" />
          <span className="w-2 h-2 rounded-full bg-[#0D9488] dark:bg-[#20C997] animate-pulse [animation-duration:1.2s] [animation-delay:0.2s]" />
          <span className="w-2 h-2 rounded-full bg-[#C026D3] dark:bg-[#F472B6] animate-pulse [animation-duration:1.2s] [animation-delay:0.4s]" />
        </div>

        {/* Anonymous & Encrypted Security badge */}
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#74707A] dark:text-[#A89CAE]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#20C997]" />
          <span>Anonymous & Encrypted</span>
        </div>
      </div>
    </div>
  );
};
