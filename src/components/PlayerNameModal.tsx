'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { ArrowRight, Sparkles, UserRound, X } from 'lucide-react';
import { motion } from 'motion/react';
import { sanitizePlayerName } from '@/lib/leaderboard';
import { playTapSound } from '@/lib/quizAudio';

interface PlayerNameModalProps {
  open: boolean;
  onConfirm: (playerName: string) => void;
  onCancel: () => void;
}

export function PlayerNameModal({ open, onConfirm, onCancel }: PlayerNameModalProps) {
  const [nameInput, setNameInput] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setNameInput('');
    setErrorMsg('');
    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = sanitizePlayerName(nameInput);
    if (!cleaned) {
      setErrorMsg('Please enter your name to begin the quiz.');
      inputRef.current?.focus();
      return;
    }
    playTapSound();
    onConfirm(cleaned);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f2942]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="player-name-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 360, damping: 26 }}
        className="w-full max-w-md rounded-2xl sm:rounded-3xl bg-white border border-slate-200 shadow-xl overflow-hidden"
      >
        <div className="bg-gradient-to-r from-[#0f2942] via-[#14395c] to-[#0d9488] px-5 py-4 sm:px-6 sm:py-5 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <UserRound className="w-5 h-5 text-amber-300" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-teal-200">
                Before Question 1
              </p>
              <h2
                id="player-name-modal-title"
                className="font-display text-lg sm:text-xl font-bold leading-tight truncate"
              >
                Enter Your Name
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playTapSound();
              onCancel();
            }}
            aria-label="Close name prompt"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Your name will appear on your personalized Achievement Certificate and the{' '}
            <span className="font-semibold text-[#0f2942]">Live Booth Leaderboard</span>.
          </p>

          <div className="space-y-1.5">
            <label
              htmlFor="quiz-player-name-input"
              className="block text-sm font-bold text-[#0f2942]"
            >
              Player Name
            </label>
            <input
              ref={inputRef}
              id="quiz-player-name-input"
              type="text"
              value={nameInput}
              maxLength={40}
              autoComplete="name"
              placeholder="e.g. Aarav, Priya, Coach Sam"
              onChange={(e) => {
                setNameInput(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              className="w-full min-h-[48px] px-4 py-2.5 rounded-xl border-2 border-slate-200 bg-slate-50/70 text-[#0f2942] text-base sm:text-lg font-semibold placeholder:font-normal placeholder:text-slate-400 focus:outline-none focus:border-[#0d9488] focus:bg-white transition-colors"
            />
            <div className="flex items-center justify-between gap-2 min-h-[20px]">
              {errorMsg ? (
                <p role="alert" className="text-xs sm:text-sm font-semibold text-red-600">
                  {errorMsg}
                </p>
              ) : (
                <span className="text-xs text-slate-500">
                  Required to track your score on the leaderboard
                </span>
              )}
              <span className="text-xs text-slate-400 tabular-nums shrink-0">
                {nameInput.trim().length}/40
              </span>
            </div>
          </div>

          <div className="pt-1 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                playTapSound();
                onCancel();
              }}
              className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm sm:text-base font-semibold transition-colors cursor-pointer"
            >
              Back
            </button>

            <motion.button
              whileTap={{ scale: 0.96 }}
              type="submit"
              className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-[#0f2942] text-base sm:text-lg font-bold shadow-sm transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Start Question 1</span>
              <ArrowRight className="w-5 h-5 shrink-0" aria-hidden="true" />
            </motion.button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
