'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { playTapSound } from '@/lib/quizAudio';

export const APP_DISPLAY_NAME = 'AI Quiz by Ashwath Amudhan';

interface PWAInstallButtonProps {
  isInstallable: boolean;
  isInstalled: boolean;
  isStandalone?: boolean;
  isInIframe?: boolean;
  isIOS: boolean;
  onInstall: () => Promise<boolean>;
  onOpenApp?: () => void;
  onToggleFullscreen?: () => void;
  compact?: boolean;
}

export function PWAInstallButton({
  isInstallable,
  isInstalled,
  isStandalone = false,
  isInIframe = false,
  isIOS,
  onInstall,
  onOpenApp,
  onToggleFullscreen,
  compact = false,
}: PWAInstallButtonProps) {
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  // Once installed in the current tab or launched in standalone app mode, switch button to Open App
  if (isInstalled || isStandalone) {
    return (
      <motion.button
        whileTap={{ scale: 0.95 }}
        type="button"
        onClick={() => {
          playTapSound();
          if (onOpenApp) {
            if (!isStandalone && onToggleFullscreen) {
              onToggleFullscreen();
            }
            onOpenApp();
          } else if (onToggleFullscreen) {
            onToggleFullscreen();
          }
        }}
        className={
          compact
            ? 'inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-[#0f2942] bg-[#0f2942] text-white hover:bg-[#163a5c] transition-colors cursor-pointer whitespace-nowrap shrink-0'
            : 'w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[54px] sm:min-h-[60px] px-6 sm:px-8 py-3.5 text-base sm:text-lg font-bold rounded-2xl border border-teal-200/40 bg-white/15 hover:bg-white/25 text-white backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'
        }
      >
        <ExternalLink
          className={compact ? 'w-4 h-4 shrink-0' : 'w-5 h-5 text-teal-200 shrink-0'}
          aria-hidden="true"
        />
        <span>Open App</span>
      </motion.button>
    );
  }

  // Native Chromium / Android / Desktop PWA install prompt ready
  if (isInstallable) {
    return (
      <motion.button
        whileTap={{ scale: 0.95 }}
        type="button"
        onClick={() => {
          playTapSound();
          void onInstall();
        }}
        className={
          compact
            ? 'inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-[#0d9488] bg-[#0d9488] text-white hover:bg-[#0b7e74] transition-colors cursor-pointer whitespace-nowrap shrink-0'
            : 'w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[54px] sm:min-h-[60px] px-6 sm:px-8 py-3.5 text-base sm:text-lg font-bold rounded-2xl border border-teal-200/40 bg-white/15 hover:bg-white/25 text-white backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'
        }
      >
        <Download
          className={compact ? 'w-4 h-4 shrink-0' : 'w-5 h-5 text-amber-300 shrink-0'}
          aria-hidden="true"
        />
        <span>{compact ? 'Install' : 'Install App'}</span>
      </motion.button>
    );
  }

  // Inside embedded preview iframe (e.g. AI Studio): open the quiz app directly in its own tab so Chrome can install it
  if (isInIframe) {
    return (
      <a
        href="/?install=1"
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => playTapSound()}
        className={
          compact
            ? 'inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-[#0d9488] bg-[#0d9488] text-white hover:bg-[#0b7e74] transition-colors cursor-pointer whitespace-nowrap shrink-0'
            : 'w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[54px] sm:min-h-[60px] px-6 sm:px-8 py-3.5 text-base sm:text-lg font-bold rounded-2xl border border-teal-200/40 bg-white/15 hover:bg-white/25 text-white backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'
        }
      >
        <ExternalLink
          className={compact ? 'w-4 h-4 shrink-0' : 'w-5 h-5 text-amber-300 shrink-0'}
          aria-hidden="true"
        />
        <span>{compact ? 'Install' : 'Install App'}</span>
      </a>
    );
  }

  // iOS Safari flow (Share -> Add to Home Screen)
  if (isIOS) {
    return (
      <>
        <motion.button
          whileTap={{ scale: 0.95 }}
          type="button"
          onClick={() => {
            playTapSound();
            setShowIOSGuide(true);
          }}
          className={
            compact
              ? 'inline-flex items-center justify-center gap-1.5 min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-300 bg-white text-[#0f2942] hover:bg-slate-100 transition-colors cursor-pointer whitespace-nowrap shrink-0'
              : 'w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[54px] sm:min-h-[60px] px-6 sm:px-8 py-3.5 text-base sm:text-lg font-bold rounded-2xl border border-teal-200/40 bg-white/15 hover:bg-white/25 text-white backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white'
          }
        >
          <Smartphone
            className={compact ? 'w-4 h-4 shrink-0' : 'w-5 h-5 text-teal-200 shrink-0'}
            aria-hidden="true"
          />
          <span>{compact ? 'Add App' : 'Install App'}</span>
        </motion.button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200 text-left space-y-4">
              <div className="flex items-start justify-between gap-3">
                <h3
                  id="ios-install-title"
                  className="font-display text-xl font-bold text-[#0f2942]"
                >
                  Install {APP_DISPLAY_NAME}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <ol className="space-y-3 text-base text-slate-700">
                <li className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-teal-50 text-[#0d9488] font-bold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span>
                    Tap the <Share className="inline w-4 h-4 mx-0.5 text-[#0f2942]" />{' '}
                    <strong>Share</strong> button in Safari.
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-teal-50 text-[#0d9488] font-bold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-7 h-7 rounded-full bg-teal-50 text-[#0d9488] font-bold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span>
                    Launch <strong>{APP_DISPLAY_NAME}</strong> from your home screen!
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[48px] rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white font-semibold cursor-pointer transition-colors"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}

interface InstallPermissionPromptBarProps {
  isInstallable: boolean;
  isInstalled: boolean;
  onInstall: () => Promise<boolean>;
}

export function InstallPermissionPromptBar({
  isInstallable,
  isInstalled,
  onInstall,
}: InstallPermissionPromptBarProps) {
  const [dismissed, setDismissed] = useState(false);
  const [showInstallFallback, setShowInstallFallback] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || isInstallable || isInstalled) {
      setShowInstallFallback(false);
      return;
    }
    if (!window.location.search.includes('install=1')) return;

    const timer = window.setTimeout(() => {
      setShowInstallFallback(true);
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [isInstallable, isInstalled]);

  if (isInstalled || dismissed || (!isInstallable && !showInstallFallback)) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
      role="region"
      aria-label="Install app permission prompt"
      className="fixed bottom-3 left-3 right-3 sm:left-auto sm:right-5 sm:bottom-5 z-40 max-w-md rounded-2xl bg-[#0f2942] text-white border border-teal-300/30 shadow-xl p-4 flex items-center justify-between gap-3"
    >
      <div className="min-w-0">
        <p className="text-sm font-bold leading-snug">
          Install {APP_DISPLAY_NAME}?
        </p>
        <p className="text-xs text-teal-100/90 leading-snug mt-0.5">
          {isInstallable
            ? 'Create a Desktop / Home Screen shortcut.'
            : 'Use the Install icon in your address bar to create a shortcut.'}
        </p>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {isInstallable && (
          <button
            type="button"
            onClick={() => {
              playTapSound();
              void onInstall();
            }}
            className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-[#0f2942] text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            Yes, Install
          </button>
        )}
        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss install prompt"
          className="p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </motion.div>
  );
}

export function InstalledNoticeBanner({
  visible,
  onDismiss,
}: {
  visible: boolean;
  onDismiss: () => void;
}) {
  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 380, damping: 26 }}
      role="status"
      aria-live="polite"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.5rem)] max-w-md rounded-2xl bg-emerald-600 text-white shadow-lg border border-emerald-400/50 px-4 py-3 flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="text-sm sm:text-base font-bold leading-snug">
          {APP_DISPLAY_NAME} is installed
        </span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss installed message"
        className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

interface FullscreenButtonProps {
  canFullscreen: boolean;
  isFullscreen: boolean;
  onToggle: () => void;
  showLabel?: boolean;
}

export function FullscreenButton({
  canFullscreen,
  isFullscreen,
  onToggle,
  showLabel = false,
}: FullscreenButtonProps) {
  if (!canFullscreen) return null;

  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      type="button"
      onClick={() => {
        playTapSound();
        onToggle();
      }}
      aria-label={isFullscreen ? 'Exit full screen' : 'Enter full screen'}
      title={isFullscreen ? 'Exit full screen' : 'Enter full screen'}
      className={
        showLabel
          ? 'inline-flex items-center justify-center gap-2 min-h-[42px] px-3.5 py-2 text-sm font-semibold rounded-xl border border-slate-300 bg-white text-[#0f2942] hover:bg-slate-100 transition-colors cursor-pointer'
          : 'inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl border border-slate-300 bg-white text-[#0f2942] hover:bg-slate-100 transition-colors cursor-pointer'
      }
    >
      {isFullscreen ? (
        <Minimize2 className="w-4 h-4 sm:w-5 sm:h-5" />
      ) : (
        <Maximize2 className="w-4 h-4 sm:w-5 sm:h-5" />
      )}
      {showLabel && <span>{isFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>}
    </motion.button>
  );
}

export function OfflineIndicator({ isOnline }: { isOnline: boolean }) {
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-950 text-xs sm:text-sm font-semibold"
    >
      <WifiOff className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
      <span>Offline Mode: Ready to Play</span>
    </div>
  );
}
