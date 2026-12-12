'use client';

import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const LEGACY_INSTALLED_KEY = 'ai_quiz_pwa_installed';

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      setIsInIframe(window.self !== window.top);
    } catch {
      setIsInIframe(true);
    }

    // Clear any stale localStorage flag so install state always reflects real browser state
    try {
      window.localStorage.removeItem(LEGACY_INSTALLED_KEY);
    } catch {
      // Ignore storage errors
    }

    // Register /sw.js (in dev, sw.js clears caches and bypasses fetch interception cleanly)
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
        // Silently ignore in unsupported embedded contexts
      });

      if (process.env.NODE_ENV !== 'production' && 'caches' in window) {
        caches
          .keys()
          .then((keys) =>
            Promise.all(
              keys
                .filter((k) => k.startsWith('ai-quiz-offline-'))
                .map((k) => caches.delete(k))
            )
          )
          .catch(() => undefined);
      }
    }

    const navWithExtras = window.navigator as Navigator & {
      standalone?: boolean;
      getInstalledRelatedApps?: () => Promise<Array<{ platform: string; url?: string; id?: string }>>;
    };

    const standaloneQuery = window.matchMedia('(display-mode: standalone)');

    const updateInstallDisplayState = () => {
      const standalone = standaloneQuery.matches || navWithExtras.standalone === true;
      setIsStandalone(standalone);
      if (standalone) {
        setIsInstalled(true);
      }
    };

    updateInstallDisplayState();

    // Verify real installed PWAs via browser API if supported
    if (typeof navWithExtras.getInstalledRelatedApps === 'function') {
      navWithExtras
        .getInstalledRelatedApps()
        .then((apps) => {
          if (apps && apps.length > 0) {
            setIsInstalled(true);
          }
        })
        .catch(() => undefined);
    }

    // iOS device detection
    const ua = window.navigator.userAgent.toLowerCase();
    const isIOSDevice =
      /iphone|ipad|ipod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsIOS(isIOSDevice);

    // Online/offline tracking
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    // Fullscreen capability & tracking
    setCanFullscreen(
      Boolean(document.fullscreenEnabled && document.documentElement.requestFullscreen)
    );
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setIsInstalled(false);
      setJustInstalled(false);
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setJustInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    standaloneQuery.addEventListener?.('change', updateInstallDisplayState);
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      standaloneQuery.removeEventListener?.('change', updateInstallDisplayState);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setJustInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  const dismissInstalledNotice = useCallback(() => {
    setJustInstalled(false);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (typeof document === 'undefined') return;
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else if (document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore browser permission/gesture restrictions
    }
  }, []);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    justInstalled,
    isStandalone,
    isInIframe,
    isIOS,
    isOnline,
    isFullscreen,
    canFullscreen,
    install,
    dismissInstalledNotice,
    toggleFullscreen,
  };
}
