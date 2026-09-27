import React, { useEffect } from 'react';
import { NexoLogo } from '../components/common/NexoLogo';
import { useAuthStore } from '../store/useAuthStore';
import { Sparkles, ShieldCheck } from 'lucide-react';

interface SplashScreenProps {
  onLoaded: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onLoaded }) => {
  const initAuth = useAuthStore((state) => state.initAuth);

  useEffect(() => {
    let finishTimer: ReturnType<typeof setTimeout>;

    const run = async () => {
      await initAuth();
      finishTimer = setTimeout(() => {
        onLoaded();
      }, 1400);
    };

    run();

    return () => {
      clearTimeout(finishTimer);
    };
  }, [initAuth, onLoaded]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between p-8 bg-[#FAF8FC] dark:bg-[#0F0B12] transition-colors overflow-hidden">
      {/* 3D ambient glows */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 rounded-full bg-gradient-to-tr from-[#8B3FA3]/20 to-[#20C997]/15 blur-3xl -z-10" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 rounded-full bg-gradient-to-tr from-[#5B1B66]/25 to-[#8B3FA3]/15 blur-3xl -z-10" />

      <div className="w-full" />

      {/* Center 3D Brand Presentation */}
      <div className="flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500 relative">
        <div className="relative flex items-center justify-center mb-6">
          <div className="absolute w-44 h-44 rounded-full border border-purple-300/40 dark:border-purple-800/40 animate-spin [animation-duration:14s]" />
          <div className="absolute w-36 h-36 rounded-full border border-teal-300/30 dark:border-teal-700/30 animate-spin [animation-duration:10s] [animation-direction:reverse]" />
          
          <div className="p-6 rounded-[36px] bg-white/80 dark:bg-[#18121C]/80 backdrop-blur-2xl border-2 border-purple-100/80 dark:border-purple-900/60 shadow-2xl shadow-purple-950/20">
            <NexoLogo size="xl" showWordmark={false} pulse={false} />
          </div>
        </div>

        <h1
          className="text-5xl font-black font-sans tracking-tight bg-gradient-to-r from-[#5B1B66] via-[#7B2B88] to-[#8B3FA3] dark:from-[#FFFFFF] dark:via-[#F1E8F7] dark:to-[#C084FC] bg-clip-text text-transparent mb-2.5 select-none"
          style={{ letterSpacing: '-0.04em' }}
        >
          NEXO
        </h1>

        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/60 dark:bg-purple-950/50 text-[#8B3FA3] dark:text-[#C084FC] text-xs font-bold tracking-widest uppercase">
          <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
          <span>Meet. Chat. Next.</span>
        </div>
      </div>

      {/* Circle / Dot Loader (No progress bar) */}
      <div className="flex flex-col items-center gap-3 safe-bottom">
        {/* Animated Bouncing Dots & Spinning Circle */}
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-[#5B1B66] dark:bg-[#C084FC] animate-bounce [animation-delay:-0.3s]" />
          <span className="w-3 h-3 rounded-full bg-[#8B3FA3] dark:bg-[#A855C7] animate-bounce [animation-delay:-0.15s]" />
          <span className="w-3 h-3 rounded-full bg-[#20C997] animate-bounce" />
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#74707A] dark:text-[#AAA3B0]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#20C997]" />
          <span>Anonymous & Encrypted</span>
        </div>
      </div>
    </div>
  );
};
