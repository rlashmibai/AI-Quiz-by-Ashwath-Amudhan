'use client';

import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const LEGACY_INSTALLED_KEY = 'ai_quiz_pwa_installed';
const INSTALLED_STATE_KEY = 'ai_quiz_app_installed_v2';

function readStoredInstalledState(): boolean {
  try {
    return window.localStorage.getItem(INSTALLED_STATE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeStoredInstalledState(installed: boolean) {
  try {
    if (installed) {
      window.localStorage.setItem(INSTALLED_STATE_KEY, '1');
    } else {
      window.localStorage.removeItem(INSTALLED_STATE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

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

    // Remove legacy key from earlier versions and restore verified v2 install state
    try {
      window.localStorage.removeItem(LEGACY_INSTALLED_KEY);
    } catch {
      // Ignore storage errors
    }

    if (readStoredInstalledState()) {
      setIsInstalled(true);
    }

    // Register /sw.js (in dev, sw.js clears caches and bypasses fetch interception cleanly)
    let cleanupSwListener: (() => void) | null = null;
    if ('serviceWorker' in navigator) {
      const isDevHost =
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname.startsWith('ais-dev-');

      const hadController = Boolean(navigator.serviceWorker.controller);
      let refreshing = false;
      const handleControllerChange = () => {
        if (isDevHost || process.env.NODE_ENV !== 'production') return;
        if (!hadController || refreshing) return;
        refreshing = true;
        window.location.reload();
      };
      navigator.serviceWorker.addEventListener('controllerchange', handleControllerChange);
      cleanupSwListener = () =>
        navigator.serviceWorker.removeEventListener('controllerchange', handleControllerChange);

      navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .then((reg) => {
          reg.update().catch(() => undefined);
        })
        .catch(() => {
          // Silently ignore in unsupported embedded contexts
        });

      if ((isDevHost || process.env.NODE_ENV !== 'production') && 'caches' in window) {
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

    const appDisplayQueries = [
      window.matchMedia('(display-mode: standalone)'),
      window.matchMedia('(display-mode: minimal-ui)'),
      window.matchMedia('(display-mode: window-controls-overlay)'),
      window.matchMedia('(display-mode: fullscreen)'),
      window.matchMedia('(display-mode: tabbed)'),
    ];

    const launchedFromPWAShortcut =
      window.location.search.includes('source=pwa') ||
      document.referrer.startsWith('android-app://');

    const updateInstallDisplayState = () => {
      const standalone =
        appDisplayQueries.some((q) => q.matches) ||
        navWithExtras.standalone === true ||
        launchedFromPWAShortcut;
      setIsStandalone(standalone);
      if (standalone) {
        setIsInstalled(true);
        writeStoredInstalledState(true);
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
            writeStoredInstalledState(true);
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

    // Browser only fires beforeinstallprompt when the PWA is NOT currently installed
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      writeStoredInstalledState(false);
      setIsInstalled(false);
      setJustInstalled(false);
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      writeStoredInstalledState(true);
      setIsInstalled(true);
      setJustInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    appDisplayQueries.forEach((q) => q.addEventListener?.('change', updateInstallDisplayState));
    document.addEventListener('fullscreenchange', handleFullscreenChange);

    return () => {
      cleanupSwListener?.();
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      appDisplayQueries.forEach((q) => q.removeEventListener?.('change', updateInstallDisplayState));
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    try {
      await deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        writeStoredInstalledState(true);
        setIsInstalled(true);
        setJustInstalled(true);
        setDeferredPrompt(null);
        return true;
      }
    } catch {
      // Ignore canceled or failed prompt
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
