import React, { useState, useEffect } from 'react';
import { Download, X, Share, PlusSquare, Sparkles, Smartphone, Check } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export const PwaInstallBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    // 1. Check if already installed / running in standalone mode
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
      document.referrer.includes('android-app://');

    if (isStandalone) {
      return;
    }

    // 2. Check if recently dismissed (within 24 hours)
    const dismissedAt = localStorage.getItem('rconnect_pwa_banner_dismissed');
    if (dismissedAt) {
      const hoursAgo = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60);
      if (hoursAgo < 24) {
        return;
      }
    }

    // 3. Detect iOS Safari
    const userAgent = window.navigator.userAgent.toLowerCase();
    const isIOSDevice = /iphone|ipad|ipod/.test(userAgent) && !(window as unknown as { MSStream?: unknown }).MSStream;
    setIsIOS(isIOSDevice);

    // 4. Capture Chromium beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setIsVisible(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // 5. Detect appinstalled event
    const handleAppInstalled = () => {
      setInstalled(true);
      setIsVisible(false);
      setDeferredPrompt(null);
      localStorage.setItem('rconnect_pwa_installed', 'true');
    };

    window.addEventListener('appinstalled', handleAppInstalled);

    // 6. For iOS or other browsers, show after a short gentle delay (2 seconds)
    const timer = setTimeout(() => {
      if (!isStandalone) {
        setIsVisible(true);
      }
    }, 2000);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      clearTimeout(timer);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      // Trigger native browser install prompt
      try {
        await deferredPrompt.prompt();
        const choiceResult = await deferredPrompt.userChoice;
        if (choiceResult.outcome === 'accepted') {
          setInstalled(true);
          setIsVisible(false);
        }
        setDeferredPrompt(null);
      } catch (err) {
        console.error('PWA install prompt error:', err);
      }
    } else if (isIOS) {
      setShowIOSGuide(true);
    } else {
      // Browser didn't support automated prompt (e.g. desktop Chrome menu / Firefox)
      alert("To install RConnect: tap your browser's menu (⋮ or share icon) and select 'Install app' or 'Add to Home Screen'.");
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    setShowIOSGuide(false);
    localStorage.setItem('rconnect_pwa_banner_dismissed', Date.now().toString());
  };

  if (!isVisible || installed) {
    return null;
  }

  return (
    <>
      {/* Down / Bottom Banner */}
      <aside
        role="region"
        aria-label="App installation banner"
        className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-6 sm:max-w-md z-40 animate-in fade-in slide-in-from-bottom-5 duration-300 pointer-events-auto"
      >
        <div className="relative overflow-hidden rounded-2xl bg-white/95 dark:bg-[#18181B]/95 backdrop-blur-md border border-[#E5E5E5] dark:border-[#27272A] shadow-2xl p-3.5 sm:p-4 text-[#171717] dark:text-[#F5F5F5]">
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
                <h2 className="font-bold text-sm tracking-tight truncate font-sans text-neutral-900 dark:text-neutral-50">
                  RConnect App
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] dark:bg-[#FF5A36]/20 dark:text-[#FF7A59]">
                  Free
                </span>
              </div>
              <p className="text-xs text-[#737373] dark:text-[#A1A1AA] line-clamp-1 mt-0.5">
                Add to Home Screen for fast, fullscreen chat
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <button
                type="button"
                onClick={handleInstallClick}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#E04826] hover:from-[#E04826] hover:to-[#C93A20] text-white text-xs font-semibold shadow-md active:scale-95 transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install</span>
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dismiss banner"
                className="p-1.5 rounded-xl text-[#737373] hover:text-[#171717] dark:text-[#A1A1AA] dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* iOS Safari Step-by-Step Installation Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="relative w-full max-w-sm rounded-3xl bg-white dark:bg-[#18181B] border border-neutral-200 dark:border-neutral-800 shadow-2xl p-5 text-neutral-900 dark:text-neutral-100 animate-in slide-in-from-bottom-6 duration-200">
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-neutral-100 dark:border-neutral-800">
              <div className="flex items-center gap-2.5">
                <img
                  src="/pwa-192.png"
                  alt="RConnect"
                  className="w-9 h-9 rounded-xl object-cover shadow border border-black/10 dark:border-white/10"
                />
                <div>
                  <h3 className="font-bold text-sm">Install RConnect on iOS</h3>
                  <p className="text-[11px] text-[#737373] dark:text-[#A1A1AA]">Safari Home Screen App</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="p-1 rounded-full text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Steps */}
            <div className="py-4 space-y-3.5 text-xs">
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] font-bold flex items-center justify-center text-xs">
                  1
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="leading-snug">
                    Tap the <strong className="inline-flex items-center gap-1 font-semibold text-[#FF5A36]"><Share className="w-3.5 h-3.5 inline" /> Share</strong> button in Safari's bottom toolbar.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] font-bold flex items-center justify-center text-xs">
                  2
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="leading-snug">
                    Scroll down and tap <strong className="inline-flex items-center gap-1 font-semibold text-[#FF5A36]"><PlusSquare className="w-3.5 h-3.5 inline" /> Add to Home Screen</strong>.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#FF5A36]/10 text-[#FF5A36] font-bold flex items-center justify-center text-xs">
                  3
                </div>
                <div className="flex-1 pt-0.5">
                  <p className="leading-snug">
                    Tap <strong className="font-semibold text-[#FF5A36]">Add</strong> in the top-right corner to launch RConnect full screen!
                  </p>
                </div>
              </div>
            </div>

            {/* Done button */}
            <button
              type="button"
              onClick={() => {
                setShowIOSGuide(false);
                setIsVisible(false);
              }}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#FF5A36] to-[#E04826] text-white font-semibold text-xs shadow-md active:scale-98 transition-all"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
