import React, { useState, useEffect } from 'react';
import { Download, X, Sparkles, Smartphone, Check } from 'lucide-react';
import { usePwaInstall } from '../../hooks/usePwaInstall';
import { PwaInstallModal } from '../modals/PwaInstallModal';

export const PwaInstallBanner: React.FC = () => {
  const {
    isInstalled,
    isBannerDismissed,
    hasNativePrompt,
    showGuide,
    setShowGuide,
    installApp,
    dismissBanner,
    isIOS,
    isAndroid,
  } = usePwaInstall();

  const [mounted, setMounted] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);

  useEffect(() => {
    // Gentle 1.5s delay on initial visit to avoid jarring the user immediately
    const timer = setTimeout(() => {
      setMounted(true);
    }, 1500);

    return () => clearTimeout(timer);
  }, []);

  const handleInstall = async () => {
    const success = await installApp();
    if (success) {
      setJustInstalled(true);
      setTimeout(() => setJustInstalled(false), 4000);
    }
  };

  const defaultPlatform = isIOS ? 'ios' : isAndroid ? 'android' : 'desktop';

  // Do not show banner if already installed or dismissed within 24h or not mounted yet
  if (!mounted || (isInstalled && !justInstalled) || isBannerDismissed) {
    return (
      <PwaInstallModal
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        onNativeInstall={handleInstall}
        hasNativePrompt={hasNativePrompt}
        defaultPlatform={defaultPlatform}
      />
    );
  }

  // Celebration state right after installing
  if (justInstalled) {
    return (
      <aside
        role="status"
        aria-live="polite"
        className="fixed bottom-20 md:bottom-6 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-md z-50 animate-in fade-in slide-in-from-bottom-5 duration-300 pointer-events-auto"
      >
        <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-md border border-[#22C55E]/40 shadow-2xl p-4 text-[#171717] dark:text-[#F5F5F5] flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#22C55E]/15 text-[#22C55E] flex items-center justify-center shrink-0">
            <Check className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-extrabold text-sm text-[#171717] dark:text-[#F5F5F5]">
              RConnect Installed!
            </h4>
            <p className="text-xs text-[#737373] dark:text-[#A1A1AA]">
              Open from your home screen or app launcher for the full experience.
            </p>
          </div>
        </div>
      </aside>
    );
  }

  return (
    <>
      {/* Down / Bottom Banner: positioned bottom-20 on mobile (above BottomNav), bottom-6 on desktop */}
      <aside
        role="region"
        aria-label="App installation banner"
        className="fixed bottom-20 md:bottom-6 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-md z-40 animate-in fade-in slide-in-from-bottom-5 duration-300 pointer-events-auto"
      >
        <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-md border border-[#EDE7E3] dark:border-[#27272A] shadow-2xl p-3.5 sm:p-4 text-[#171717] dark:text-[#F5F5F5]">
          {/* Subtle gradient glow */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#FF5A36] via-[#FF8A00] to-[#FF5A36]" />

          <div className="flex items-center gap-3">
            {/* App Icon */}
            <div className="relative flex-shrink-0">
              <img
                src="/pwa-192.png"
                alt="RConnect"
                className="w-12 h-12 rounded-xl object-cover shadow-md border border-black/10 dark:border-white/10"
              />
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#FF5A36] text-[9px] font-bold text-white shadow">
                <Sparkles className="w-2.5 h-2.5" />
              </span>
            </div>

            {/* App Info */}
            <div className="flex-1 min-w-0 pr-1">
              <div className="flex items-center gap-1.5">
                <h2 className="font-extrabold text-sm tracking-tight truncate font-sans text-neutral-900 dark:text-neutral-50">
                  RConnect App
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] dark:bg-[#FF5A36]/20 dark:text-[#FF7A59]">
                  Free
                </span>
              </div>
              <p className="text-xs text-[#737373] dark:text-[#A1A1AA] line-clamp-1 mt-0.5">
                Install for fast, fullscreen chat & notifications
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={handleInstall}
                className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#E04826] hover:from-[#E04826] hover:to-[#C93A20] text-white text-xs font-bold shadow-md active:scale-95 transition-all"
                aria-label="Install RConnect application"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install</span>
              </button>

              <button
                type="button"
                onClick={dismissBanner}
                aria-label="Dismiss banner"
                className="p-1.5 rounded-xl text-[#737373] hover:text-[#171717] dark:text-[#A1A1AA] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Step-by-Step Multi-Platform Installation Modal */}
      <PwaInstallModal
        isOpen={showGuide}
        onClose={() => setShowGuide(false)}
        onNativeInstall={handleInstall}
        hasNativePrompt={hasNativePrompt}
        defaultPlatform={defaultPlatform}
      />
    </>
  );
};

export default PwaInstallBanner;
