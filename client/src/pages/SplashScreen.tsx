import React, { useEffect, useState } from 'react';
import { NexoLogo } from '../components/common/NexoLogo';
import { useAuthStore } from '../store/useAuthStore';
import { Sparkles, ShieldCheck } from 'lucide-react';

interface SplashScreenProps {
  onLoaded: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onLoaded }) => {
  const initAuth = useAuthStore((state) => state.initAuth);
  const [progress, setProgress] = useState(15);

  useEffect(() => {
    let pTimer: ReturnType<typeof setInterval>;
    let finishTimer: ReturnType<typeof setTimeout>;

    const run = async () => {
      pTimer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 90) return 90;
          return prev + 18;
        });
      }, 200);

      await initAuth();
      setProgress(100);

      finishTimer = setTimeout(() => {
        onLoaded();
      }, 1200);
    };

    run();

    return () => {
      clearInterval(pTimer);
      clearTimeout(finishTimer);
    };
  }, [initAuth, onLoaded]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between p-8 bg-[#FAF8FC] dark:bg-[#0F0B12] transition-colors overflow-hidden">
      {/* Dynamic 3D ambient glows */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 rounded-full bg-gradient-to-tr from-[#8B3FA3]/25 to-[#20C997]/20 blur-3xl -z-10 animate-pulse [animation-duration:4s]" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 rounded-full bg-gradient-to-tr from-[#5B1B66]/30 to-[#8B3FA3]/20 blur-3xl -z-10 animate-pulse [animation-duration:5s]" />

      <div className="w-full" />

      {/* Center 3D Brand Presentation */}
      <div className="flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500 relative">
        {/* Orbital holographic rings */}
        <div className="relative flex items-center justify-center mb-6">
          <div className="absolute w-44 h-44 rounded-full border border-purple-300/40 dark:border-purple-800/40 animate-spin [animation-duration:12s]" />
          <div className="absolute w-36 h-36 rounded-full border border-teal-300/30 dark:border-teal-700/30 animate-spin [animation-duration:8s] [animation-direction:reverse]" />
          
          <div className="p-6 rounded-[36px] bg-white/80 dark:bg-[#18121C]/80 backdrop-blur-2xl border-2 border-purple-100/80 dark:border-purple-900/60 shadow-2xl shadow-purple-950/20">
            <NexoLogo size="xl" showWordmark={false} pulse={true} />
          </div>
        </div>

        <h1 className="text-4xl font-black tracking-tight bg-gradient-to-r from-[#5B1B66] via-[#8B3FA3] to-[#20C997] dark:from-[#FFFFFF] dark:via-[#C084FC] dark:to-[#20C997] bg-clip-text text-transparent mb-2">
          NEXO
        </h1>

        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100/60 dark:bg-purple-950/50 text-[#8B3FA3] dark:text-[#C084FC] text-xs font-bold tracking-widest uppercase">
          <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
          <span>Meet. Chat. Next.</span>
        </div>
      </div>

      {/* Progress & Live Session Status */}
      <div className="w-full max-w-xs flex flex-col items-center gap-3 safe-bottom">
        <div className="w-full h-1.5 rounded-full bg-purple-100 dark:bg-purple-950/60 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#5B1B66] via-[#8B3FA3] to-[#20C997] transition-all duration-300 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#74707A] dark:text-[#AAA3B0]">
          <ShieldCheck className="w-3.5 h-3.5 text-[#20C997]" />
          <span>Securing private anonymous token</span>
        </div>
      </div>
    </div>
  );
};
