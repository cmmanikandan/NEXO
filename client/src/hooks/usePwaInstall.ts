import { useState, useEffect, useCallback } from 'react';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __pwaInstallPrompt?: BeforeInstallPromptEvent | null;
  }
}

export function usePwaInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(
    () => (typeof window !== 'undefined' ? window.__pwaInstallPrompt || null : null)
  );
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
      document.referrer.includes('android-app://');
    const localFlag = localStorage.getItem('rconnect_pwa_installed') === 'true';
    return isStandalone || localFlag;
  });
  const [showGuide, setShowGuide] = useState<boolean>(false);
  const [isBannerDismissed, setIsBannerDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const dismissedAt = localStorage.getItem('rconnect_pwa_banner_dismissed');
    if (!dismissedAt) return false;
    const hours = (Date.now() - parseInt(dismissedAt, 10)) / (1000 * 60 * 60);
    return hours < 24;
  });

  // Device detection
  const userAgent = typeof window !== 'undefined' ? window.navigator.userAgent.toLowerCase() : '';
  const isIOS = /iphone|ipad|ipod/.test(userAgent) && !(window as unknown as { MSStream?: unknown }).MSStream;
  const isAndroid = /android/.test(userAgent);
  const isDesktop = !isIOS && !isAndroid;

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Check standalone mode dynamically
    const checkStandalone = () => {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
        document.referrer.includes('android-app://');
      if (standalone) {
        setIsInstalled(true);
        localStorage.setItem('rconnect_pwa_installed', 'true');
      }
    };

    checkStandalone();

    // Check if early capture in index.html already caught the event
    if (window.__pwaInstallPrompt) {
      setDeferredPrompt(window.__pwaInstallPrompt);
    }

    // Listener for custom event dispatched from index.html
    const handlePwaReady = (e: CustomEvent) => {
      if (e.detail) {
        setDeferredPrompt(e.detail as BeforeInstallPromptEvent);
      } else if (window.__pwaInstallPrompt) {
        setDeferredPrompt(window.__pwaInstallPrompt);
      }
    };

    // Native beforeinstallprompt listener
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      const pEvent = e as BeforeInstallPromptEvent;
      window.__pwaInstallPrompt = pEvent;
      setDeferredPrompt(pEvent);
    };

    // App installed listener
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      window.__pwaInstallPrompt = null;
      localStorage.setItem('rconnect_pwa_installed', 'true');
    };

    window.addEventListener('rconnect_pwa_ready', handlePwaReady as EventListener);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('rconnect_pwa_installed', handleAppInstalled);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('rconnect_pwa_ready', handlePwaReady as EventListener);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('rconnect_pwa_installed', handleAppInstalled);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const installApp = useCallback(async () => {
    const promptEvent = deferredPrompt || (typeof window !== 'undefined' ? window.__pwaInstallPrompt : null);

    if (promptEvent) {
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice && choice.outcome === 'accepted') {
          setIsInstalled(true);
          localStorage.setItem('rconnect_pwa_installed', 'true');
        }
        setDeferredPrompt(null);
        if (typeof window !== 'undefined') {
          window.__pwaInstallPrompt = null;
        }
        return true;
      } catch (err) {
        console.warn('Native PWA install prompt error, showing guide fallback:', err);
        setShowGuide(true);
        return false;
      }
    } else {
      // Fallback for iOS, Chrome Desktop omnibox, or browsers where prompt is handled via menu
      setShowGuide(true);
      return false;
    }
  }, [deferredPrompt]);

  const dismissBanner = useCallback(() => {
    setIsBannerDismissed(true);
    setShowGuide(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('rconnect_pwa_banner_dismissed', Date.now().toString());
    }
  }, []);

  return {
    deferredPrompt,
    hasNativePrompt: !!deferredPrompt || (typeof window !== 'undefined' && !!window.__pwaInstallPrompt),
    isInstalled,
    isInstallable: !isInstalled,
    showGuide,
    setShowGuide,
    isBannerDismissed,
    dismissBanner,
    installApp,
    isIOS,
    isAndroid,
    isDesktop,
  };
}
