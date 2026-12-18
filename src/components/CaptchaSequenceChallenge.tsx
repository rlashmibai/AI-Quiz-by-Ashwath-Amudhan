'use client';

import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Cpu, Layers, Lightbulb, RotateCcw, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { CaptchaSequenceStep } from '@/data/questions';
import {
  playCorrectSound,
  playIncorrectSound,
  playTapSound,
  playTileToggleSound,
} from '@/lib/quizAudio';

export interface SequenceSavedState {
  selectedOrder: string[];
  verified: boolean;
  passed: boolean;
  pointsEarned: number;
}

interface CaptchaSequenceChallengeProps {
  questionId: number;
  shuffleSeed: number;
  question: string;
  instruction: string;
  sequenceTitle?: string;
  steps: CaptchaSequenceStep[];
  hint?: string;
  explanation?: string;
  isLastQuestion: boolean;
  savedState?: SequenceSavedState;
  onComplete: (pointsEarned: number, state: SequenceSavedState) => void;
  onProceedNext: () => void;
}

function seededShuffle<T>(items: T[], seed: number): T[] {
  const arr = [...items];
  let s = seed || 1;
  for (let i = arr.length - 1; i > 0; i -= 1) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const PASTEL_STYLES = [
  'bg-violet-50 border-violet-200 hover:border-violet-400',
  'bg-sky-50 border-sky-200 hover:border-sky-400',
  'bg-teal-50 border-teal-200 hover:border-teal-400',
  'bg-amber-50 border-amber-200 hover:border-amber-400',
];

export function CaptchaSequenceChallenge({
  questionId,
  shuffleSeed,
  question,
  instruction,
  sequenceTitle = 'AI Pipeline Assembly CAPTCHA',
  steps,
  hint,
  explanation,
  isLastQuestion,
  savedState,
  onComplete,
  onProceedNext,
}: CaptchaSequenceChallengeProps) {
  const orderedCorrect = useMemo(
    () => [...steps].sort((a, b) => a.orderIndex - b.orderIndex),
    [steps]
  );
  const randomizedSteps = useMemo(() => {
    if (steps.length <= 1) return [...steps];

    for (let attempt = 0; attempt < 24; attempt += 1) {
      const candidate = seededShuffle(
        steps,
        shuffleSeed + questionId * 53 + attempt * 19
      );
      const hasSameSlot = candidate.some(
        (step, idx) => step.id === orderedCorrect[idx]?.id
      );
      if (!hasSameSlot) {
        return candidate;
      }
    }

    const candidate = seededShuffle(steps, shuffleSeed + questionId * 53);
    for (let i = 0; i < orderedCorrect.length; i += 1) {
      if (candidate[i]?.id === orderedCorrect[i]?.id) {
        const swapIdx = candidate.findIndex(
          (s, j) =>
            j !== i &&
            s.id !== orderedCorrect[i]?.id &&
            candidate[i]?.id !== orderedCorrect[j]?.id
        );
        if (swapIdx !== -1) {
          [candidate[i], candidate[swapIdx]] = [candidate[swapIdx], candidate[i]];
        }
      }
    }
    return candidate;
  }, [steps, orderedCorrect, shuffleSeed, questionId]);

  const [selectedOrder, setSelectedOrder] = useState<string[]>(savedState?.selectedOrder ?? []);
  const [verified, setVerified] = useState<boolean>(savedState?.verified ?? false);
  const [passed, setPassed] = useState<boolean>(savedState?.passed ?? false);
  const [pointsEarned, setPointsEarned] = useState<number>(
    savedState?.pointsEarned ?? (savedState?.passed ? 10 : 0)
  );
  const [showHint, setShowHint] = useState<boolean>(false);

  const handleToggleStep = (stepId: string) => {
    if (verified) return;
    const isAlreadySelected = selectedOrder.includes(stepId);
    if (!isAlreadySelected && selectedOrder.length >= steps.length) return;
    playTileToggleSound(!isAlreadySelected);
    setSelectedOrder((prev) => {
      if (prev.includes(stepId)) {
        return prev.filter((id) => id !== stepId);
      }
      if (prev.length >= steps.length) return prev;
      return [...prev, stepId];
    });
  };

  const handleSlotClick = (slotIndex: number) => {
    if (verified) return;
    const idAtSlot = selectedOrder[slotIndex];
    if (!idAtSlot) return;
    playTileToggleSound(false);
    setSelectedOrder((prev) => prev.filter((id) => id !== idAtSlot));
  };

  const handleReset = () => {
    if (verified) return;
    playTapSound();
    setSelectedOrder([]);
  };

  const allSelected = selectedOrder.length === steps.length;

  const handleVerify = () => {
    if (verified || !allSelected) return;
    const totalSteps = orderedCorrect.length;
    const correctPositions = orderedCorrect.filter(
      (step, idx) => selectedOrder[idx] === step.id
    ).length;

    let earned = 0;
    if (totalSteps > 0) {
      if (correctPositions === totalSteps) {
        earned = 10;
      } else {
        const ratio = correctPositions / totalSteps;
        if (ratio >= 0.7) {
          earned = 8;
        } else if (ratio >= 0.45) {
          earned = 5;
        } else if (correctPositions >= 1) {
          earned = 2;
        }
      }
    }

    const isExactMatch = earned === 10;
    if (earned >= 5) {
      playCorrectSound();
    } else {
      playIncorrectSound();
    }

    setVerified(true);
    setPassed(isExactMatch);
    setPointsEarned(earned);
    onComplete(earned, {
      selectedOrder,
      verified: true,
      passed: isExactMatch,
      pointsEarned: earned,
    });
  };

  return (
    <section className="flex-1 rounded-2xl sm:rounded-3xl border border-indigo-400/40 bg-gradient-to-br from-purple-700 via-indigo-700 to-blue-700 text-white shadow-sm overflow-hidden flex flex-col min-[820px]:landscape:grid min-[820px]:landscape:grid-cols-12 lg:grid lg:grid-cols-12">
      {/* Left Column in Landscape Tablet & Laptop */}
      <div className="min-[820px]:landscape:col-span-5 lg:col-span-5 flex flex-col justify-between gap-3 p-4 sm:p-5 lg:p-6 bg-white/10 border-b min-[820px]:landscape:border-b-0 min-[820px]:landscape:border-r lg:border-b-0 lg:border-r border-white/20">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-cyan-200">
            <Cpu className="w-4 h-4" />
            <span>{sequenceTitle}</span>
          </div>

          <h2 className="font-display text-xl sm:text-[1.65rem] lg:text-[1.9rem] font-bold leading-snug">
            {question}
          </h2>

          <p className="text-sm sm:text-[1.05rem] text-indigo-100 font-medium leading-snug">
            {instruction}
          </p>

          {!verified && hint && (
            <div className="pt-0.5 space-y-1.5">
              <motion.button
                whileTap={{ scale: 0.94 }}
                type="button"
                aria-expanded={showHint}
                onClick={() => {
                  playTapSound();
                  setShowHint((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 text-xs sm:text-sm font-semibold rounded-xl border border-amber-300/60 bg-amber-300/20 hover:bg-amber-300/30 text-amber-100 transition-colors cursor-pointer"
              >
                <Lightbulb className="w-4 h-4 text-amber-200 shrink-0" />
                <span>{showHint ? 'Hide Hint' : 'Show Hint'}</span>
              </motion.button>

              {showHint && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 380, damping: 26 }}
                  role="note"
                  className="rounded-xl border border-amber-200 bg-amber-50/95 p-2.5 text-amber-950 text-xs sm:text-sm font-medium leading-snug flex items-start gap-2"
                >
                  <Lightbulb className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    <strong className="font-bold">Hint: </strong>
                    {hint}
                  </span>
                </motion.div>
              )}
            </div>
          )}
        </div>

        {/* Arrow-Connected Sequence Slots */}
        <div className="rounded-xl bg-white/95 text-[#0f2942] p-2 sm:p-2.5 grid grid-cols-2 sm:grid-cols-4 min-[820px]:landscape:grid-cols-2 lg:grid-cols-2 gap-1.5 sm:gap-2">
          {orderedCorrect.map((_, slotIdx) => {
            const chosenId = selectedOrder[slotIdx];
            const chosenStep = steps.find((s) => s.id === chosenId);
            const isSlotCorrect =
              verified && chosenStep && orderedCorrect[slotIdx].id === chosenStep.id;
            const isSlotWrong =
              verified && (!chosenStep || orderedCorrect[slotIdx].id !== chosenStep.id);

            let slotStyle = 'border-dashed border-slate-300 bg-slate-50 text-slate-400';
            if (verified) {
              slotStyle = isSlotCorrect
                ? 'border-solid border-emerald-600 bg-emerald-50 text-emerald-950'
                : isSlotWrong
                ? 'border-solid border-red-600 bg-red-50 text-red-950'
                : slotStyle;
            } else if (chosenStep) {
              slotStyle =
                'border-solid border-blue-500 bg-blue-50 text-[#0f2942] hover:bg-blue-100/70';
            }

            return (
              <motion.button
                key={`slot-${slotIdx}`}
                whileTap={!verified && chosenStep ? { scale: 0.94 } : undefined}
                animate={{ scale: chosenStep ? 1 : 0.98 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                type="button"
                disabled={verified || !chosenStep}
                onClick={() => handleSlotClick(slotIdx)}
                className={`min-h-[44px] sm:min-h-[46px] px-2 sm:px-2.5 py-1.5 rounded-lg border-2 text-left transition-colors flex items-center justify-between gap-1.5 ${slotStyle} ${
                  !verified && chosenStep ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-[10px] font-bold uppercase tracking-wider opacity-75">
                    Step {slotIdx + 1}
                  </div>
                  <div className="text-xs sm:text-sm font-bold leading-tight truncate">
                    {chosenStep ? chosenStep.label : '-'}
                  </div>
                </div>
                {slotIdx < orderedCorrect.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Action Bar OR Big Explanation */}
        {!verified ? (
          <div className="pt-2 border-t border-white/20 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs sm:text-base font-semibold tabular-nums">
                {selectedOrder.length} / {steps.length} steps selected
              </span>
              {selectedOrder.length > 0 && (
                <motion.button
                  whileTap={{ scale: 0.94 }}
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[44px] text-xs sm:text-sm font-semibold px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span>Reset</span>
                </motion.button>
              )}
            </div>

            <motion.button
              whileTap={allSelected ? { scale: 0.96 } : undefined}
              type="button"
              disabled={!allSelected}
              onClick={handleVerify}
              className={`w-full min-h-[46px] sm:min-h-[48px] px-6 py-2.5 text-sm sm:text-lg font-bold tracking-wide rounded-xl transition-colors ${
                !allSelected
                  ? 'bg-white/20 text-white/50 cursor-not-allowed'
                  : 'bg-white text-[#0f2942] hover:bg-slate-100 shadow-sm cursor-pointer'
              }`}
            >
              VERIFY
            </motion.button>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 24 }}
            aria-live="polite"
            className={`flex-1 flex flex-col justify-between gap-3 rounded-2xl border p-3.5 sm:p-4 ${
              passed
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : pointsEarned > 0
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-red-50 border-red-300 text-red-950'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {passed ? (
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-700 shrink-0 mt-0.5" />
              ) : pointsEarned > 0 ? (
                <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-amber-700 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-700 shrink-0 mt-0.5" />
              )}
              <div className="space-y-2 min-w-0 flex-1">
                <p className="text-base sm:text-lg font-bold leading-snug">
                  {passed
                    ? 'Correct! Sequence assembled!'
                    : pointsEarned > 0
                    ? 'Partially Correct!'
                    : 'Incorrect! Here is the correct order:'}
                </p>
                {explanation && (
                  <p className="text-sm sm:text-base leading-relaxed opacity-95">
                    {explanation}
                  </p>
                )}

                <div className="overflow-hidden rounded-xl border border-black/10 bg-white/85 text-[#0f2942]">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-100/80 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                        <th className="py-1.5 px-2.5 w-8 tabular-nums">#</th>
                        <th className="py-1.5 px-2.5">Step</th>
                        {orderedCorrect.some((s) => Boolean(s.subtitle)) && (
                          <th className="py-1.5 px-2.5">Details</th>
                        )}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/80">
                      {orderedCorrect.map((step, idx) => (
                        <tr key={step.id}>
                          <td className="py-1.5 px-2.5 font-bold text-indigo-700 tabular-nums">
                            {idx + 1}
                          </td>
                          <td className="py-1.5 px-2.5 font-bold">{step.label}</td>
                          {orderedCorrect.some((s) => Boolean(s.subtitle)) && (
                            <td className="py-1.5 px-2.5 text-slate-600 font-medium">
                              {step.subtitle ?? '-'}
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={onProceedNext}
              className="mt-auto w-full inline-flex items-center justify-center gap-2 min-h-[44px] sm:min-h-[48px] px-5 py-2 text-sm sm:text-base font-semibold text-white bg-[#0f2942] hover:bg-[#163a5c] rounded-xl transition-colors cursor-pointer"
            >
              <span>{isLastQuestion ? 'View Score' : 'Next Question'}</span>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </motion.button>
          </motion.div>
        )}
      </div>

      {/* Right Column in Landscape Tablet & Laptop: 2x2 Illustrated Cards */}
      <div className="min-[820px]:landscape:col-span-7 lg:col-span-7 p-3 sm:p-4 lg:p-5 bg-white/95 text-[#0f2942] flex flex-col justify-center">
        <div className="grid grid-cols-2 gap-2 sm:gap-3">
          {randomizedSteps.map((step, idx) => {
            const seqPosition = selectedOrder.indexOf(step.id);
            const isSelected = seqPosition !== -1;

            let cardStyle = PASTEL_STYLES[idx % PASTEL_STYLES.length];
            if (verified) {
              const isCorrectSlot = orderedCorrect[seqPosition]?.id === step.id;
              cardStyle = isCorrectSlot
                ? 'bg-emerald-50 border-emerald-600 ring-2 ring-emerald-500/30'
                : 'bg-red-50 border-red-600 ring-2 ring-red-500/30';
            } else if (isSelected) {
              cardStyle =
                'bg-blue-50 border-blue-600 ring-2 ring-blue-500/30';
            }

            return (
              <motion.button
                key={step.id}
                whileTap={!verified ? { scale: 0.94 } : undefined}
                animate={{ scale: isSelected && !verified ? 0.98 : 1 }}
                transition={{ type: 'spring', stiffness: 460, damping: 24 }}
                type="button"
                disabled={verified}
                onClick={() => handleToggleStep(step.id)}
                className={`relative rounded-xl border-2 p-2 sm:p-2.5 text-center transition-colors duration-150 flex flex-col items-center gap-1.5 sm:gap-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${cardStyle} ${
                  !verified ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                {isSelected && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 520, damping: 20 }}
                    className="absolute top-1.5 right-1.5 sm:top-2 sm:right-2 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-blue-600 text-white font-bold text-xs sm:text-sm flex items-center justify-center shadow-sm z-10 tabular-nums"
                  >
                    {seqPosition + 1}
                  </motion.span>
                )}

                {step.imageSrc ? (
                  <div className="w-full h-24 sm:h-28 md:h-32 rounded-lg overflow-hidden bg-white border border-white shadow-xs">
                    <img
                      src={step.imageSrc}
                      alt={step.label}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white/90 border border-white shadow-xs flex items-center justify-center mt-2">
                    <Layers className="w-6 h-6 sm:w-7 sm:h-7 text-indigo-600 shrink-0" aria-hidden="true" />
                  </div>
                )}

                <span
                  className={
                    step.imageSrc
                      ? 'text-xs sm:text-sm md:text-base font-bold text-[#0f2942] leading-tight'
                      : 'text-sm sm:text-base md:text-lg font-bold text-[#0f2942] leading-tight pb-2'
                  }
                >
                  {step.label}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
