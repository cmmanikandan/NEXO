import React, { useEffect } from 'react';
import { NexoLogo } from '../components/common/NexoLogo';
import { useAuthStore } from '../store/useAuthStore';

interface SplashScreenProps {
  onLoaded: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onLoaded }) => {
  const initAuth = useAuthStore((state) => state.initAuth);
  const isInitialized = useAuthStore((state) => state.isInitialized);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const startAuth = async () => {
      await initAuth();
      // Ensure splash displays at least 1.5s for smooth visual transition
      timer = setTimeout(() => {
        onLoaded();
      }, 1500);
    };

    startAuth();

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [initAuth, onLoaded]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-between p-8 bg-[#FAF8FC] dark:bg-[#0F0B12] transition-colors">
      <div className="w-full" />

      {/* Center Brand Identity */}
      <div className="flex flex-col items-center text-center animate-in fade-in zoom-in-95 duration-500">
        <NexoLogo size="xl" showWordmark={true} pulse={true} className="flex-col gap-4" />

        <div className="mt-4 space-y-1">
          <p className="text-sm font-bold tracking-[0.2em] text-[#8B3FA3] dark:text-[#C084FC] uppercase">
            Meet. Chat. Next.
          </p>
          <p className="text-xs text-[#74707A] dark:text-[#AAA3B0]">
            One tap. Someone new.
          </p>
        </div>
      </div>

      {/* Bottom Loading Indicator & Privacy Badge */}
      <div className="flex flex-col items-center gap-4 safe-bottom">
        <div className="w-6 h-6 border-2 border-purple-200 dark:border-purple-900 border-t-[#8B3FA3] dark:border-t-[#C084FC] rounded-full animate-spin" />
        <span className="text-[11px] font-medium text-[#74707A] dark:text-[#AAA3B0]">
          Securing anonymous session...
        </span>
      </div>
    </div>
  );
};
