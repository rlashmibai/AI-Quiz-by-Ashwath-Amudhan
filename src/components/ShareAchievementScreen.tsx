'use client';

import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { motion } from 'motion/react';
import { ACHIEVEMENT_TIERS, getAchievementTier } from '@/lib/achievements';
import { sanitizePlayerName } from '@/lib/leaderboard';
import { playTapSound } from '@/lib/quizAudio';

interface ShareAchievementScreenProps {
  finalScore: number;
  playerName?: string;
  onBackToResults: () => void;
  onRestartQuiz: () => void;
}

const FALLBACK_APP_URL = 'https://ai-quiz-sigma.vercel.app';

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m5.81 13.97c-.24.68-1.41 1.3-1.95 1.38-.51.08-1.15.11-1.86-.12-.44-.14-1-.33-1.71-.64-3.01-1.3-4.97-4.33-5.12-4.53-.15-.2-1.22-1.62-1.22-3.09 0-1.47.77-2.2 1.04-2.5.27-.3.6-.37.8-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.24.6.84 2.05.91 2.2.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.39-.45.52-.15.15-.31.31-.13.61.18.3.78 1.29 1.68 2.09 1.15 1.03 2.13 1.35 2.43 1.5.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.67-.15.27.1 1.74.82 2.04.97.3.15.5.22.57.34.08.12.08.7-.16 1.38z" />
    </svg>
  );
}

async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', 'true');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function ShareAchievementScreen({
  finalScore,
  playerName,
  onBackToResults,
  onRestartQuiz,
}: ShareAchievementScreenProps) {
  const tier = getAchievementTier(finalScore);
  const safeName = playerName ? sanitizePlayerName(playerName) : '';
  const [appUrl, setAppUrl] = useState(FALLBACK_APP_URL);
  const [copiedPost, setCopiedPost] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [downloadingImage, setDownloadingImage] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      setAppUrl(window.location.origin.replace(/\/+$/, ''));
    }
  }, []);

  const queryString = safeName
    ? `score=${finalScore}&name=${encodeURIComponent(safeName)}`
    : `score=${finalScore}`;
  const shareUrl = `${appUrl}/?${queryString}`;
  const defaultMessage = safeName
    ? `I'm ${safeName}! I completed the Artificial Intelligence Quiz by Tricky Toddlers and got ${tier.title} (${finalScore}/100)!\n\nTry the quiz and test your AI skills here:\n${shareUrl}`
    : `I successfully attempted the Artificial Intelligence Quiz by Tricky Toddlers and got ${tier.title} (${finalScore}/100)!\n\nTry the quiz and test your AI skills here:\n${shareUrl}`;
  const [shareMessage, setShareMessage] = useState(defaultMessage);

  useEffect(() => {
    const nextQuery = safeName
      ? `score=${finalScore}&name=${encodeURIComponent(safeName)}`
      : `score=${finalScore}`;
    const nextShareUrl = `${appUrl}/?${nextQuery}`;
    setShareMessage(
      safeName
        ? `I'm ${safeName}! I completed the Artificial Intelligence Quiz by Tricky Toddlers and got ${tier.title} (${finalScore}/100)!\n\nTry the quiz and test your AI skills here:\n${nextShareUrl}`
        : `I successfully attempted the Artificial Intelligence Quiz by Tricky Toddlers and got ${tier.title} (${finalScore}/100)!\n\nTry the quiz and test your AI skills here:\n${nextShareUrl}`
    );
  }, [appUrl, finalScore, safeName, tier.title]);

  const linkedInShareUrl = `https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(
    shareMessage
  )}`;
  const whatsAppShareUrl = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;

  const handleCopyPost = async () => {
    playTapSound();
    const ok = await copyTextSafely(shareMessage);
    if (ok) {
      setCopiedPost(true);
      window.setTimeout(() => setCopiedPost(false), 2200);
    }
  };

  const handleCopyLink = async () => {
    playTapSound();
    const ok = await copyTextSafely(shareUrl);
    if (ok) {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2200);
    }
  };

  const handleDownloadBadgeCard = async () => {
    playTapSound();
    setDownloadingImage(true);
    try {
      try {
        const res = await fetch(`/api/og?${queryString}`);
        if (res.ok) {
          const blob = await res.blob();
          const blobUrl = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.download = `ai-quiz-${tier.id}-${finalScore}.png`;
          link.href = blobUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.setTimeout(() => URL.revokeObjectURL(blobUrl), 2500);
          return;
        }
      } catch {
        // Fallback to local canvas when offline
      }

      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 630;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Navy-to-teal celebratory backdrop matching the Unlocked Achievement preview
      const bg = ctx.createLinearGradient(0, 0, 1200, 630);
      bg.addColorStop(0, '#0b2035');
      bg.addColorStop(0.55, '#0f2942');
      bg.addColorStop(1, '#0f5e59');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 1200, 630);

      // Load earned badge artwork
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve) => {
        img.onload = () => resolve();
        img.onerror = () => resolve();
        img.src = tier.imageSrc;
      });

      // Left image frame
      ctx.save();
      drawRoundedRect(ctx, 72, 130, 350, 350, 32);
      ctx.clip();
      if (img.naturalWidth > 0) {
        ctx.drawImage(img, 72, 130, 350, 350);
      } else {
        ctx.fillStyle = tier.accentHex;
        ctx.fillRect(72, 130, 350, 350);
      }
      ctx.restore();

      // White border around badge artwork
      drawRoundedRect(ctx, 72, 130, 350, 350, 32);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 5;
      ctx.stroke();

      // Header text
      ctx.fillStyle = '#99f6e4';
      ctx.font = '700 24px system-ui, -apple-system, sans-serif';
      ctx.fillText('Artificial Intelligence Quiz · Tricky Toddlers', 72, 74);

      // Right typography matching Unlocked Achievement preview
      ctx.fillStyle = '#5eead4';
      ctx.font = '700 28px system-ui, -apple-system, sans-serif';
      ctx.fillText(
        safeName ? `Unlocked Achievement · ${safeName}` : 'Unlocked Achievement',
        476,
        175
      );

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 64px system-ui, -apple-system, sans-serif';
      ctx.fillText(tier.title, 476, 254);

      ctx.fillStyle = '#fcd34d';
      ctx.font = '800 58px system-ui, -apple-system, sans-serif';
      ctx.fillText(`${finalScore} / 100`, 476, 334);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '500 25px system-ui, -apple-system, sans-serif';
      const words = tier.message.split(' ');
      let line = '';
      let y = 398;
      for (const word of words) {
        const testLine = line ? `${line} ${word}` : word;
        if (ctx.measureText(testLine).width > 650) {
          ctx.fillText(line, 476, y);
          line = word;
          y += 36;
        } else {
          line = testLine;
        }
      }
      if (line) {
        ctx.fillText(line, 476, y);
      }

      ctx.fillStyle = '#99f6e4';
      ctx.font = '700 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(shareUrl, 72, 566);

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `ai-quiz-${tier.id}-${finalScore}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setDownloadingImage(false);
    }
  };

  return (
    <main className="min-h-dvh w-full flex flex-col p-3 sm:p-5 md:p-6 overflow-y-auto bg-[#f8fafc]">
      <motion.section
        initial={{ opacity: 0, y: 12, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        aria-labelledby="share-achievement-title"
        className="w-full max-w-6xl mx-auto flex-1 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden grid grid-cols-1 min-[820px]:landscape:grid-cols-12 lg:grid-cols-12"
      >
        {/* Left Column: Visual Achievement Preview + All 6 Levels Showcase */}
        <div className="min-[820px]:landscape:col-span-6 lg:col-span-6 bg-gradient-to-br from-[#0b2035] via-[#0f2942] to-[#0f5e59] text-white p-5 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-semibold text-teal-200 tracking-wide">
                Artificial Intelligence Quiz · Tricky Toddlers
              </p>
              <button
                type="button"
                onClick={() => {
                  playTapSound();
                  onBackToResults();
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Back to Score</span>
              </button>
            </div>

            {/* Featured Earned Level Spotlight */}
            <div className="flex flex-col sm:flex-row items-center gap-5 pt-1">
              <div className="w-36 h-36 sm:w-40 sm:h-40 rounded-2xl overflow-hidden border-2 border-white/80 shadow-md bg-slate-900 shrink-0 flex items-center justify-center">
                <img
                  src={tier.imageSrc}
                  alt={tier.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="text-center sm:text-left space-y-1.5 min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-teal-200">
                  {safeName ? `Unlocked Achievement · ${safeName}` : 'Unlocked Achievement'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-white leading-tight text-balance">
                  {tier.title}
                </h2>
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-amber-300 tabular-nums">
                  {finalScore} / 100
                </p>
                <p className="text-xs sm:text-sm text-slate-200/90 leading-snug max-w-sm">
                  {tier.message}
                </p>
              </div>
            </div>
          </div>

          {/* All 6 Achievement Levels Visual Guide */}
          <div className="pt-5 border-t border-white/15 space-y-3">
            <div className="flex items-center justify-between gap-2 text-xs sm:text-sm text-teal-100/90">
              <span className="font-semibold">All Achievement Levels</span>
              <span className="tabular-nums text-teal-200/80">Score 0-100</span>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {ACHIEVEMENT_TIERS.map((level) => {
                const isEarned = level.id === tier.id;
                return (
                  <div
                    key={level.id}
                    className={`rounded-xl p-1.5 text-center transition-colors ${
                      isEarned
                        ? 'bg-white text-[#0f2942] ring-2 ring-amber-300 shadow-sm'
                        : 'bg-white/10 text-slate-200/85'
                    }`}
                  >
                    <div className="w-full aspect-square rounded-lg overflow-hidden mb-1.5 bg-slate-800/40">
                      <img
                        src={level.imageSrc}
                        alt={level.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-[10px] font-bold leading-tight truncate">
                      {level.title}
                    </div>
                    <div
                      className={`text-[10px] font-semibold tabular-nums mt-0.5 ${
                        isEarned ? 'text-[#0d9488]' : 'text-teal-200/75'
                      }`}
                    >
                      {level.range}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Clear Share Text, App Link & LinkedIn / WhatsApp Actions */}
        <div className="min-[820px]:landscape:col-span-6 lg:col-span-6 p-5 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="space-y-1.5">
              <p className="text-xs sm:text-sm font-semibold text-[#0d9488]">
                One-Click Score & Badge Sharing
              </p>
              <h1
                id="share-achievement-title"
                className="font-display text-2xl sm:text-3xl font-extrabold text-[#0f2942] leading-tight text-balance"
              >
                Share Your Achievement
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Celebrate your AI quiz milestone on LinkedIn or WhatsApp with your score, badge level, and quiz link.
              </p>
            </div>

            {/* Editable / Copy-Ready Post Text */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="share-post-text"
                  className="text-sm font-semibold text-[#0f2942]"
                >
                  Your Share Message
                </label>
                <button
                  type="button"
                  onClick={handleCopyPost}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[#0f2942] text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedPost ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span className="text-emerald-700">Copied Message</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Copy Message</span>
                    </>
                  )}
                </button>
              </div>

              <textarea
                id="share-post-text"
                rows={4}
                value={shareMessage}
                onChange={(e) => setShareMessage(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm sm:text-base text-[#0f2942] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#0d9488] focus:bg-white resize-none"
              />
            </div>

            {/* Quiz Link Bar */}
            <div className="space-y-1.5">
              <span className="text-sm font-semibold text-[#0f2942] block">
                Link to the Quiz App
              </span>
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/80 p-2 pl-3.5">
                <span className="text-xs sm:text-sm font-medium text-slate-700 truncate flex-1 select-all">
                  {shareUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[#0f2942] text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span className="text-emerald-700">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Copy Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* LinkedIn & WhatsApp Share Actions ONLY */}
            <div className="space-y-2.5 pt-1">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="text-sm font-semibold text-[#0f2942]">
                  Share Directly On
                </span>
                <span className="text-xs text-slate-500">
                  Link automatically shows your badge preview card
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={linkedInShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playTapSound()}
                  className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-5 py-3 rounded-xl bg-[#0A66C2] hover:bg-[#08529d] text-white text-sm sm:text-base font-bold shadow-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A66C2]"
                >
                  <LinkedInIcon className="w-5 h-5 shrink-0" />
                  <span>Share on LinkedIn</span>
                  <ExternalLink className="w-4 h-4 opacity-80 shrink-0" aria-hidden="true" />
                </a>

                <a
                  href={whatsAppShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playTapSound()}
                  className="inline-flex items-center justify-center gap-2.5 min-h-[52px] px-5 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white text-sm sm:text-base font-bold shadow-xs transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D]"
                >
                  <WhatsAppIcon className="w-5 h-5 shrink-0" />
                  <span>Share on WhatsApp</span>
                  <ExternalLink className="w-4 h-4 opacity-80 shrink-0" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          {/* Bottom Secondary Actions: Download Badge Image & Play Again */}
          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={downloadingImage}
              onClick={handleDownloadBadgeCard}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-[#0f2942] text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{downloadingImage ? 'Preparing Image...' : 'Download Badge Card'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                playTapSound();
                onRestartQuiz();
              }}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#0f2942] hover:bg-[#163a5c] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Play Again</span>
            </button>
          </div>
        </div>
      </motion.section>
    </main>
  );
}
