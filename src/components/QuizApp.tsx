'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Compass,
  Lightbulb,
  Medal,
  Rocket,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import { QUIZ_QUESTIONS, QuizQuestion } from '@/data/questions';
import { usePWAInstall } from '@/hooks/usePWAInstall';
import {
  getQuizMuted,
  playCorrectSound,
  playIncorrectSound,
  playTapSound,
  setQuizMuted,
} from '@/lib/quizAudio';
import {
  LeaderboardEntry,
  sanitizePlayerName,
  submitLeaderboardScore,
  subscribeTopLeaderboard,
} from '@/lib/leaderboard';
import { CaptchaGridChallenge, GridSavedState } from './CaptchaGridChallenge';
import { CaptchaPairsChallenge, PairsSavedState } from './CaptchaPairsChallenge';
import { CaptchaSequenceChallenge, SequenceSavedState } from './CaptchaSequenceChallenge';
import { CorrectAnswerConfetti } from './CorrectAnswerConfetti';
import { LiveLeaderboardCard } from './LiveLeaderboardCard';
import { PlayerNameModal } from './PlayerNameModal';
import {
  FullscreenButton,
  InstalledNoticeBanner,
  InstallPermissionPromptBar,
  OfflineIndicator,
  PWAInstallButton,
} from './PWAControls';
import { ProjectRatingEndScreen } from './ProjectRatingEndScreen';
import { QuizResultsScreen } from './QuizResultsScreen';
import { ShareAchievementScreen } from './ShareAchievementScreen';

type QuizPhase = 'welcome' | 'intro-rating' | 'quiz' | 'results' | 'share';

interface QuizHistoryState {
  __aiQuizNav: true;
  phase: QuizPhase;
  questionIndex: number;
}

function buildQuizUrl(phase: QuizPhase, questionIndex: number): string {
  const base = `${window.location.pathname}${window.location.search}`;
  if (phase === 'intro-rating') return `${base}#rate`;
  if (phase === 'quiz') return `${base}#q${questionIndex + 1}`;
  if (phase === 'results') return `${base}#results`;
  if (phase === 'share') return `${base}#share`;
  return base;
}

function parseQuizHash(hash: string, totalQuestions: number): { phase: QuizPhase; questionIndex: number } {
  if (hash === '#rate') return { phase: 'intro-rating', questionIndex: 0 };
  if (hash === '#results') return { phase: 'results', questionIndex: Math.max(0, totalQuestions - 1) };
  if (hash === '#share') return { phase: 'share', questionIndex: Math.max(0, totalQuestions - 1) };
  const match = /^#q(\d+)$/.exec(hash);
  if (match) {
    const idx = Math.min(Math.max(0, Number.parseInt(match[1], 10) - 1), Math.max(0, totalQuestions - 1));
    return { phase: 'quiz', questionIndex: idx };
  }
  return { phase: 'welcome', questionIndex: 0 };
}

const WELCOME_ACHIEVEMENT_TIERS = [
  {
    range: '0–20',
    title: 'AI Explorer',
    Icon: Compass,
    cardClass: 'bg-teal-50/90 border-teal-200 text-teal-950',
    iconClass: 'bg-teal-600 text-white',
    rangeClass: 'text-teal-700',
  },
  {
    range: '21–40',
    title: 'AI Beginner',
    Icon: Lightbulb,
    cardClass: 'bg-amber-50/90 border-amber-200 text-amber-950',
    iconClass: 'bg-amber-500 text-white',
    rangeClass: 'text-amber-700',
  },
  {
    range: '41–60',
    title: 'AI Learner',
    Icon: BrainCircuit,
    cardClass: 'bg-violet-50/90 border-violet-200 text-violet-950',
    iconClass: 'bg-violet-600 text-white',
    rangeClass: 'text-violet-700',
  },
  {
    range: '61–80',
    title: 'AI Enthusiast',
    Icon: Rocket,
    cardClass: 'bg-sky-50/90 border-sky-200 text-sky-950',
    iconClass: 'bg-blue-600 text-white',
    rangeClass: 'text-blue-700',
  },
  {
    range: '81–90',
    title: 'AI Expert',
    Icon: Medal,
    cardClass: 'bg-indigo-50/90 border-indigo-200 text-indigo-950',
    iconClass: 'bg-indigo-700 text-white',
    rangeClass: 'text-indigo-700',
  },
  {
    range: '91–100',
    title: 'AI Champion',
    Icon: Trophy,
    cardClass: 'bg-orange-50/90 border-orange-200 text-orange-950',
    iconClass: 'bg-gradient-to-br from-amber-500 to-orange-500 text-white',
    rangeClass: 'text-orange-700',
  },
];

type SavedAnswerEntry =
  | { kind: 'mcq'; selectedOptionIndex: number }
  | { kind: 'grid'; state: GridSavedState }
  | { kind: 'pairs'; state: PairsSavedState }
  | { kind: 'sequence'; state: SequenceSavedState };

export function QuizApp() {
  const questions: QuizQuestion[] = QUIZ_QUESTIONS;
  const totalQuestions = questions.length;

  const [phase, setPhase] = useState<QuizPhase>('welcome');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(101);
  const [answersById, setAnswersById] = useState<Record<number, SavedAnswerEntry>>({});
  const [totalPoints, setTotalPoints] = useState(0);
  const [confettiBurstKey, setConfettiBurstKey] = useState(0);
  const [muted, setMuted] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [showNameModal, setShowNameModal] = useState(false);
  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const [currentLeaderboardEntryId, setCurrentLeaderboardEntryId] = useState<string | null>(null);

  const maxPoints = totalQuestions * 10;
  const scaledScore = maxPoints > 0 ? Math.round((totalPoints / maxPoints) * 100) : 0;

  const {
    isInstallable,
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
  } = usePWAInstall();

  const advancingRef = useRef(false);
  const scoredQuestionIdsRef = useRef<Set<number>>(new Set());
  const submittedAttemptRef = useRef(false);
  const currentIndexRef = useRef<number>(currentIndex);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    if (phase !== 'welcome' && phase !== 'results') return;
    setLeaderboardLoading(true);
    setLeaderboardError(null);

    const unsubscribe = subscribeTopLeaderboard(
      (entries) => {
        setLeaderboardEntries(entries);
        setLeaderboardLoading(false);
        setLeaderboardError(null);
      },
      (err) => {
        setLeaderboardLoading(false);
        setLeaderboardError(err.message || 'Failed to sync leaderboard');
      }
    );

    return () => unsubscribe();
  }, [phase]);

  useEffect(() => {
    if (phase !== 'results' || submittedAttemptRef.current) return;
    const cleanedName = sanitizePlayerName(playerName);
    if (!cleanedName) return;

    submittedAttemptRef.current = true;
    let cancelled = false;

    submitLeaderboardScore({
      playerName: cleanedName,
      score: scaledScore,
      earnedPoints: totalPoints,
      maxPoints,
    })
      .then((entryId) => {
        if (!cancelled) {
          setCurrentLeaderboardEntryId(entryId);
        }
      })
      .catch((err) => {
        console.error('Unable to submit score to leaderboard:', err);
      });

    return () => {
      cancelled = true;
    };
  }, [phase, playerName, scaledScore, totalPoints, maxPoints]);

  const pushQuizHistory = useCallback((nextPhase: QuizPhase, nextIndex: number) => {
    if (typeof window === 'undefined') return;
    const currentState = window.history.state as Partial<QuizHistoryState> | null;
    if (
      currentState?.__aiQuizNav &&
      currentState.phase === nextPhase &&
      currentState.questionIndex === nextIndex
    ) {
      return;
    }
    const nextState: QuizHistoryState = {
      __aiQuizNav: true,
      phase: nextPhase,
      questionIndex: nextIndex,
    };
    window.history.pushState(nextState, '', buildQuizUrl(nextPhase, nextIndex));
  }, []);

  // Initialize browser history state & handle browser Back/Forward buttons
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const parsed = parseQuizHash(window.location.hash, totalQuestions);
    const initialPhase: QuizPhase =
      parsed.phase === 'intro-rating' ? 'intro-rating' : 'welcome';
    const initialState: QuizHistoryState = {
      __aiQuizNav: true,
      phase: initialPhase,
      questionIndex: 0,
    };
    window.history.replaceState(initialState, '', buildQuizUrl(initialPhase, 0));
    if (initialPhase !== 'welcome') {
      setPhase(initialPhase);
    }

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as Partial<QuizHistoryState> | null;
      if (state?.__aiQuizNav && state.phase) {
        const clampedIndex = Math.min(
          Math.max(0, state.questionIndex ?? 0),
          Math.max(0, totalQuestions - 1)
        );
        setPhase(state.phase);
        setCurrentIndex(clampedIndex);
        return;
      }

      const fallback = parseQuizHash(window.location.hash, totalQuestions);
      setPhase(fallback.phase);
      setCurrentIndex(fallback.questionIndex);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [totalQuestions]);

  const handleToggleMute = () => {
    const next = !getQuizMuted();
    setQuizMuted(next);
    setMuted(next);
    if (!next) {
      playTapSound();
    }
  };

  const goToNext = useCallback(() => {
    if (advancingRef.current) return;
    advancingRef.current = true;
    playTapSound();

    const prevIndex = currentIndexRef.current;
    if (prevIndex + 1 < totalQuestions) {
      const nextIndex = prevIndex + 1;
      setCurrentIndex(nextIndex);
      pushQuizHistory('quiz', nextIndex);
    } else {
      setPhase('results');
      pushQuizHistory('results', prevIndex);
    }

    setTimeout(() => {
      advancingRef.current = false;
    }, 50);
  }, [pushQuizHistory, totalQuestions]);

  const goToPrevious = useCallback(() => {
    if (advancingRef.current) return;
    const prevIndex = currentIndexRef.current;
    if (prevIndex <= 0) return;
    playTapSound();
    const targetIndex = prevIndex - 1;
    setCurrentIndex(targetIndex);
    pushQuizHistory('quiz', targetIndex);
  }, [pushQuizHistory]);

  // ArrowLeft / ArrowRight keyboard navigation during quiz
  useEffect(() => {
    if (phase !== 'quiz') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPrevious();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [phase, goToNext, goToPrevious]);

  const handleOpenIntroRating = () => {
    playTapSound();
    setShowNameModal(false);
    setPhase('intro-rating');
    pushQuizHistory('intro-rating', 0);
  };

  const handleRequestStartQuiz = () => {
    playTapSound();
    setShowNameModal(true);
  };

  const handleConfirmPlayerName = (confirmedName: string) => {
    const safeName = sanitizePlayerName(confirmedName);
    if (!safeName) return;
    advancingRef.current = false;
    scoredQuestionIdsRef.current = new Set();
    submittedAttemptRef.current = false;
    setPlayerName(safeName);
    setShowNameModal(false);
    setCurrentLeaderboardEntryId(null);
    setShuffleSeed(Math.floor(Math.random() * 100000) + 1);
    setAnswersById({});
    setCurrentIndex(0);
    setTotalPoints(0);
    setConfettiBurstKey(0);
    setPhase('quiz');
    pushQuizHistory('quiz', 0);
  };

  const handleRestartQuiz = () => {
    playTapSound();
    advancingRef.current = false;
    scoredQuestionIdsRef.current = new Set();
    submittedAttemptRef.current = false;
    setPlayerName('');
    setShowNameModal(false);
    setCurrentLeaderboardEntryId(null);
    setAnswersById({});
    setCurrentIndex(0);
    setTotalPoints(0);
    setConfettiBurstKey(0);
    setPhase('welcome');
    pushQuizHistory('welcome', 0);
  };

  const handleOpenShare = () => {
    setPhase('share');
    pushQuizHistory('share', currentIndexRef.current);
  };

  const handleBackToResults = () => {
    setPhase('results');
    pushQuizHistory('results', currentIndexRef.current);
  };

  const recordScoreOnce = (questionId: number, pointsEarned: number) => {
    if (scoredQuestionIdsRef.current.has(questionId)) return;
    scoredQuestionIdsRef.current.add(questionId);
    if (pointsEarned > 0) {
      setTotalPoints((prev) => prev + pointsEarned);
    }
  };

  const handleSelectOption = (question: QuizQuestion, optionIndex: number) => {
    if (answersById[question.id] || advancingRef.current) return;

    const isCorrect = optionIndex === question.correctIndex;
    const pointsEarned = isCorrect ? 10 : 0;
    if (isCorrect) {
      playCorrectSound();
      setConfettiBurstKey((prev) => prev + 1);
    } else {
      playIncorrectSound();
    }

    setAnswersById((prev) => ({
      ...prev,
      [question.id]: { kind: 'mcq', selectedOptionIndex: optionIndex },
    }));
    recordScoreOnce(question.id, pointsEarned);
  };

  const handleCaptchaComplete = (
    questionId: number,
    pointsEarned: number,
    entry: SavedAnswerEntry
  ) => {
    if (answersById[questionId] || advancingRef.current) return;

    if (pointsEarned === 10) {
      setConfettiBurstKey((prev) => prev + 1);
    }

    setAnswersById((prev) => ({
      ...prev,
      [questionId]: entry,
    }));
    recordScoreOnce(questionId, pointsEarned);
  };

  // 1. Welcome Screen
  if (phase === 'welcome') {
    return (
      <main className="min-h-dvh w-full flex flex-col p-2.5 sm:p-4 md:p-6 overflow-y-auto">
        <InstalledNoticeBanner
          visible={justInstalled}
          onDismiss={dismissInstalledNotice}
        />
        <InstallPermissionPromptBar
          isInstallable={isInstallable}
          isInstalled={isInstalled}
          onInstall={install}
        />
        <motion.section
          initial={{ opacity: 0, y: 12, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          aria-labelledby="quiz-welcome-title"
          className="relative w-full flex-1 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col min-[820px]:landscape:grid min-[820px]:landscape:grid-cols-12 lg:grid lg:grid-cols-12"
        >
          {/* Top-right exhibition controls: Offline badge + Fullscreen */}
          <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 flex items-center gap-2">
            <OfflineIndicator isOnline={isOnline} />
            <FullscreenButton
              canFullscreen={canFullscreen}
              isFullscreen={isFullscreen}
              onToggle={toggleFullscreen}
            />
          </div>

          {/* Left / Top Hero Panel */}
          <div className="relative overflow-hidden min-[820px]:landscape:col-span-6 lg:col-span-6 bg-gradient-to-br from-[#0f2942] via-[#14395c] to-[#0d9488] text-white px-5 pt-14 pb-7 sm:px-8 sm:py-8 lg:px-10 lg:py-10 flex flex-col justify-center items-center text-center">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-20"
              style={{
                backgroundImage: 'radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)',
                backgroundSize: '22px 22px',
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full bg-teal-400/20 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-20 w-72 h-72 rounded-full bg-amber-300/15 blur-3xl"
            />

            <div className="relative z-10 w-full max-w-xl mx-auto flex flex-col items-center text-center">
              <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-xl bg-white/15 border border-white/25 text-teal-100 text-xs sm:text-sm font-semibold tracking-wide mb-4 shadow-xs">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
                <span>School Educarnival</span>
              </div>

              <p className="text-base sm:text-lg lg:text-xl font-medium text-teal-100/95 tracking-wide">
                Welcome to the
              </p>

              <h1
                id="quiz-welcome-title"
                className="mt-1.5 font-display text-3xl sm:text-4xl lg:text-[2.75rem] xl:text-5xl font-extrabold tracking-tight text-white leading-[1.12]"
              >
                Artificial Intelligence Quiz
              </h1>

              <p className="mt-2.5 sm:mt-3 text-xl sm:text-2xl lg:text-[1.75rem] font-bold text-teal-300">
                by Tricky Toddlers
              </p>

              <div className="mt-4 sm:mt-5 w-16 h-1 rounded-full bg-teal-300/40" aria-hidden="true" />

              <p className="mt-4 sm:mt-5 text-sm sm:text-base lg:text-lg text-slate-100/95 leading-relaxed max-w-lg">
                Test your AI knowledge with interactive puzzles, unlock your achievement badge, and win exciting goodies!
              </p>

              <p className="mt-2 text-base sm:text-lg lg:text-xl font-semibold text-teal-200">
                Let&apos;s learn AI together!
              </p>

              <div className="mt-6 sm:mt-7 w-full sm:w-auto flex flex-col sm:flex-row items-center justify-center gap-3">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  whileHover={{ scale: 1.02 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                  type="button"
                  onClick={handleOpenIntroRating}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 min-h-[54px] sm:min-h-[60px] px-9 sm:px-11 py-3.5 text-lg sm:text-xl font-bold text-[#0f2942] bg-amber-300 hover:bg-amber-200 rounded-2xl shadow-md transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                >
                  <span>Let&apos;s Begin</span>
                  <ArrowRight className="w-6 h-6 shrink-0" />
                </motion.button>

                <PWAInstallButton
                  isInstallable={isInstallable}
                  isInstalled={isInstalled}
                  isStandalone={isStandalone}
                  isInIframe={isInIframe}
                  isIOS={isIOS}
                  onInstall={install}
                  onOpenApp={handleOpenIntroRating}
                  onToggleFullscreen={toggleFullscreen}
                />
              </div>
            </div>
          </div>

          {/* Right / Bottom Live Booth Leaderboard & Achievement Levels Showcase */}
          <div className="min-[820px]:landscape:col-span-6 lg:col-span-6 bg-slate-50/70 p-4 sm:p-6 lg:p-7 flex flex-col justify-center gap-4 sm:gap-5">
            <div className="min-[820px]:landscape:pr-12 lg:pr-14">
              <LiveLeaderboardCard
                entries={leaderboardEntries}
                loading={leaderboardLoading}
                errorMessage={leaderboardError}
                compact
              />
            </div>

            <div className="space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-display text-base sm:text-lg font-bold text-[#0f2942]">
                  AI Achievement Levels
                </h2>
                <p className="text-xs text-slate-600 font-medium">
                  Score out of 100
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {WELCOME_ACHIEVEMENT_TIERS.map((tier, idx) => {
                  const TierIcon = tier.Icon;
                  return (
                    <motion.div
                      key={tier.title}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        type: 'spring',
                        stiffness: 340,
                        damping: 26,
                        delay: 0.04 * idx,
                      }}
                      className={`rounded-xl border p-2.5 flex items-center gap-2.5 shadow-xs ${tier.cardClass}`}
                    >
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 shadow-xs ${tier.iconClass}`}
                        aria-hidden="true"
                      >
                        <TierIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className={`text-[11px] font-extrabold tabular-nums ${tier.rangeClass}`}>
                          {tier.range}
                        </div>
                        <div className="font-display text-xs sm:text-sm font-bold leading-tight truncate">
                          {tier.title}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.section>
      </main>
    );
  }

  // 1b. Pre-Quiz Project Rating Reminder Screen
  if (phase === 'intro-rating') {
    return (
      <>
        <ProjectRatingEndScreen
          mode="intro"
          onStartQuiz={handleRequestStartQuiz}
        />
        <PlayerNameModal
          open={showNameModal}
          onConfirm={handleConfirmPlayerName}
          onCancel={() => setShowNameModal(false)}
        />
      </>
    );
  }

  // 4. Achievement Results Screen & 5. Dedicated Share Page
  if (phase === 'results') {
    return (
      <QuizResultsScreen
        finalScore={scaledScore}
        earnedPoints={totalPoints}
        maxPoints={maxPoints}
        playerName={playerName}
        leaderboardEntries={leaderboardEntries}
        leaderboardLoading={leaderboardLoading}
        leaderboardError={leaderboardError}
        currentEntryId={currentLeaderboardEntryId}
        onShareScore={handleOpenShare}
        onRestartQuiz={handleRestartQuiz}
      />
    );
  }

  if (phase === 'share') {
    return (
      <ShareAchievementScreen
        finalScore={scaledScore}
        playerName={playerName}
        onBackToResults={handleBackToResults}
        onRestartQuiz={handleRestartQuiz}
      />
    );
  }

  // 2. Quiz Screen & 3. Instant Answer Feedback
  const currentQuestion = questions[currentIndex];
  if (!currentQuestion) return null;

  const regularQuestionsCount = questions.filter((q) => !q.isBonus).length;
  const bonusQuestionsCount = totalQuestions - regularQuestionsCount;
  const isLastQuestion = currentIndex === totalQuestions - 1;
  const savedEntry = answersById[currentQuestion.id];
  const hasAnswered = Boolean(savedEntry);

  const progressPercent = Math.round(
    ((currentIndex + (hasAnswered ? 1 : 0)) / totalQuestions) * 100
  );

  return (
    <main className="min-h-dvh w-full flex flex-col p-2.5 sm:p-4 md:p-6 overflow-y-auto">
      <InstalledNoticeBanner
        visible={justInstalled}
        onDismiss={dismissInstalledNotice}
      />
      <CorrectAnswerConfetti burstKey={confettiBurstKey} />
      <motion.div
        key={currentQuestion.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 360, damping: 28 }}
        className="w-full flex-1 flex flex-col gap-2.5 sm:gap-3"
      >
        {/* Responsive Header: Mobile wraps progress bar to row 2; Tablet/Laptop displays single inline row */}
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-3 gap-y-2 px-1">
          <div className="order-1 flex items-center gap-2">
            {currentQuestion.isBonus ? (
              <span className="inline-flex items-center gap-1.5 text-sm sm:text-lg font-bold text-amber-700 tabular-nums whitespace-nowrap">
                <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 shrink-0" aria-hidden="true" />
                <span>Bonus Question ({currentIndex + 1} of {totalQuestions})</span>
              </span>
            ) : (
              <span className="text-sm sm:text-lg font-bold text-[#0f2942] tabular-nums whitespace-nowrap">
                Question {currentIndex + 1} of {regularQuestionsCount}
                {bonusQuestionsCount > 0 ? ` (+${bonusQuestionsCount} Bonus)` : ''}
              </span>
            )}
            <OfflineIndicator isOnline={isOnline} />
          </div>

          <div
            className="order-3 w-full sm:order-2 sm:w-auto sm:flex-1 h-2.5 sm:h-3 bg-slate-200 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={currentIndex + (hasAnswered ? 1 : 0)}
            aria-valuemin={0}
            aria-valuemax={totalQuestions}
          >
            <div
              className="h-full bg-[#0d9488] rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="order-2 sm:order-3 flex items-center gap-1.5 sm:gap-2 shrink-0">
            <PWAInstallButton
              isInstallable={isInstallable}
              isInstalled={isInstalled}
              isStandalone={isStandalone}
              isInIframe={isInIframe}
              isIOS={isIOS}
              onInstall={install}
              onToggleFullscreen={toggleFullscreen}
              compact
            />

            <FullscreenButton
              canFullscreen={canFullscreen}
              isFullscreen={isFullscreen}
              onToggle={toggleFullscreen}
            />

            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              onClick={handleToggleMute}
              aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
              title={muted ? 'Unmute sounds' : 'Mute sounds'}
              className="inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl border border-slate-300 bg-white text-[#0f2942] hover:bg-slate-100 transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4 sm:w-5 sm:h-5 text-slate-400" /> : <Volume2 className="w-4 h-4 sm:w-5 sm:h-5" />}
            </motion.button>

            <motion.button
              whileTap={currentIndex > 0 ? { scale: 0.94 } : undefined}
              type="button"
              disabled={currentIndex === 0}
              onClick={goToPrevious}
              aria-label="Previous question"
              className={`inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[40px] sm:min-h-[44px] min-w-[70px] sm:min-w-[88px] px-2.5 sm:px-4 py-2 text-sm sm:text-base font-semibold rounded-xl border transition-colors ${
                currentIndex === 0
                  ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                  : 'border-slate-300 bg-white text-[#0f2942] hover:bg-slate-100 cursor-pointer'
              }`}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              onClick={goToNext}
              aria-label={isLastQuestion ? 'Finish quiz' : 'Next question'}
              className="inline-flex items-center justify-center gap-1 sm:gap-1.5 min-h-[40px] sm:min-h-[44px] min-w-[70px] sm:min-w-[88px] px-2.5 sm:px-4 py-2 text-sm sm:text-base font-semibold rounded-xl border border-[#0f2942] bg-[#0f2942] text-white hover:bg-[#163a5c] transition-colors cursor-pointer"
            >
              <span>{isLastQuestion ? 'Finish' : 'Next'}</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        {/* Question / Challenge Card */}
        <div className="flex-1 flex flex-col">
          {currentQuestion.type === 'captcha-grid' && currentQuestion.gridTiles ? (
            <CaptchaGridChallenge
              questionId={currentQuestion.id}
              shuffleSeed={shuffleSeed}
              question={currentQuestion.question}
              instruction={currentQuestion.instruction ?? 'Select all applicable tiles.'}
              theme={currentQuestion.gridTheme ?? 'blue-captcha'}
              tiles={currentQuestion.gridTiles}
              hint={currentQuestion.hint}
              explanation={currentQuestion.explanation}
              isLastQuestion={isLastQuestion}
              savedState={savedEntry?.kind === 'grid' ? savedEntry.state : undefined}
              onComplete={(pts, state) =>
                handleCaptchaComplete(currentQuestion.id, pts, { kind: 'grid', state })
              }
              onProceedNext={goToNext}
            />
          ) : currentQuestion.type === 'captcha-pairs' &&
            currentQuestion.leftPairs &&
            currentQuestion.rightPairs ? (
            <CaptchaPairsChallenge
              questionId={currentQuestion.id}
              shuffleSeed={shuffleSeed}
              question={currentQuestion.question}
              instruction={
                currentQuestion.instruction ??
                'Tap an item on the left, then tap its match on the right.'
              }
              leftTitle={currentQuestion.pairsLeftTitle}
              rightTitle={currentQuestion.pairsRightTitle}
              leftPairs={currentQuestion.leftPairs}
              rightPairs={currentQuestion.rightPairs}
              hint={currentQuestion.hint}
              explanation={currentQuestion.explanation}
              isLastQuestion={isLastQuestion}
              savedState={savedEntry?.kind === 'pairs' ? savedEntry.state : undefined}
              onComplete={(pts, state) =>
                handleCaptchaComplete(currentQuestion.id, pts, { kind: 'pairs', state })
              }
              onProceedNext={goToNext}
            />
          ) : currentQuestion.type === 'captcha-sequence' &&
            currentQuestion.sequenceSteps ? (
            <CaptchaSequenceChallenge
              questionId={currentQuestion.id}
              shuffleSeed={shuffleSeed}
              question={currentQuestion.question}
              instruction={
                currentQuestion.instruction ?? 'Arrange the steps in order.'
              }
              sequenceTitle={currentQuestion.sequenceTitle}
              steps={currentQuestion.sequenceSteps}
              hint={currentQuestion.hint}
              explanation={currentQuestion.explanation}
              isLastQuestion={isLastQuestion}
              savedState={savedEntry?.kind === 'sequence' ? savedEntry.state : undefined}
              onComplete={(pts, state) =>
                handleCaptchaComplete(currentQuestion.id, pts, { kind: 'sequence', state })
              }
              onProceedNext={goToNext}
            />
          ) : (
            <StandardQuestionCard
              question={currentQuestion}
              selectedOptionIndex={
                savedEntry?.kind === 'mcq' ? savedEntry.selectedOptionIndex : null
              }
              isLastQuestion={isLastQuestion}
              onSelectOption={(idx) => handleSelectOption(currentQuestion, idx)}
              onProceedNext={goToNext}
            />
          )}
        </div>
      </motion.div>
    </main>
  );
}

interface StandardQuestionCardProps {
  question: QuizQuestion;
  selectedOptionIndex: number | null;
  isLastQuestion: boolean;
  onSelectOption: (optionIndex: number) => void;
  onProceedNext: () => void;
}

function StandardQuestionCard({
  question,
  selectedOptionIndex,
  isLastQuestion,
  onSelectOption,
  onProceedNext,
}: StandardQuestionCardProps) {
  const [showHint, setShowHint] = useState(false);
  const hasAnswered = selectedOptionIndex !== null;
  const isCorrectSelection =
    hasAnswered && selectedOptionIndex === question.correctIndex;
  const correctOption = question.options[question.correctIndex];
  const hasOptionImages = question.options.some((opt) => Boolean(opt.image));

  return (
    <section className="flex-1 bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-sm p-4 sm:p-6 md:p-8 flex flex-col justify-between gap-4 sm:gap-5">
      <div className="space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="font-display text-xl sm:text-2xl md:text-3xl lg:text-[2.15rem] font-bold text-[#0f2942] leading-snug flex-1 min-w-[220px]">
            {question.question}
          </h2>

          {!hasAnswered && question.hint && (
            <motion.button
              whileTap={{ scale: 0.94 }}
              type="button"
              aria-expanded={showHint}
              onClick={() => {
                playTapSound();
                setShowHint((prev) => !prev);
              }}
              className={`inline-flex items-center gap-1.5 min-h-[40px] sm:min-h-[44px] px-3.5 py-2 text-sm sm:text-base font-semibold rounded-xl border transition-colors cursor-pointer shrink-0 ${
                showHint
                  ? 'border-amber-400 bg-amber-100 text-amber-950'
                  : 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
              }`}
            >
              <Lightbulb className="w-4 h-4 sm:w-5 sm:h-5 text-amber-600 shrink-0" />
              <span>{showHint ? 'Hide Hint' : 'Hint'}</span>
            </motion.button>
          )}
        </div>

        {!hasAnswered && showHint && question.hint && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 26 }}
            role="note"
            className="rounded-xl sm:rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 text-amber-950 flex items-start gap-2.5"
          >
            <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm sm:text-base lg:text-lg font-medium leading-snug">
              <span className="font-bold">Hint: </span>
              {question.hint}
            </p>
          </motion.div>
        )}
      </div>

      {question.questionImage && (
        <div className="w-full rounded-xl border border-slate-200/80 bg-white p-2.5 flex items-center justify-center">
          <img
            src={question.questionImage.src}
            alt={question.questionImage.alt}
            className="w-full max-h-40 sm:max-h-48 object-contain rounded-lg"
          />
        </div>
      )}

      {/* Large-text responsive option buttons filling available space */}
      <div
        className={
          hasOptionImages
            ? 'flex-1 grid grid-cols-1 sm:grid-cols-3 auto-rows-fr gap-3 sm:gap-4'
            : 'flex-1 grid grid-cols-1 sm:grid-cols-2 auto-rows-fr gap-3 sm:gap-4'
        }
      >
        {question.options.map((option, idx) => {
          const isSelected = selectedOptionIndex === idx;
          const isCorrectOption = idx === question.correctIndex;

          let cardStyle =
            'border-slate-200 bg-white text-[#0f2942] hover:border-[#0d9488] hover:bg-teal-50/30 shadow-xs';

          if (hasAnswered) {
            if (isCorrectOption) {
              cardStyle =
                'border-emerald-600 bg-emerald-50 text-emerald-950 shadow-none';
            } else if (isSelected && !isCorrectOption) {
              cardStyle =
                'border-red-600 bg-red-50 text-red-950 shadow-none';
            } else {
              cardStyle =
                'border-slate-200 bg-slate-50/70 text-slate-400 shadow-none opacity-75';
            }
          }

          return (
            <motion.button
              key={`${question.id}-opt-${idx}`}
              whileTap={!hasAnswered ? { scale: 0.96 } : undefined}
              animate={{ scale: hasAnswered && isSelected ? 1.01 : 1 }}
              transition={{ type: 'spring', stiffness: 450, damping: 24 }}
              type="button"
              disabled={hasAnswered}
              onClick={() => onSelectOption(idx)}
              className={`w-full min-h-[64px] sm:min-h-[80px] md:min-h-[88px] rounded-xl sm:rounded-2xl border-2 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d9488] ${cardStyle} ${
                hasOptionImages
                  ? 'p-3 sm:p-3.5 flex flex-col items-center text-center justify-center gap-2'
                  : 'px-4 py-3 sm:px-6 sm:py-5 flex items-center justify-between gap-3'
              } ${!hasAnswered ? 'cursor-pointer' : 'cursor-default'}`}
            >
              {option.image && (
                <div className="w-full h-24 rounded-xl bg-white border border-slate-100 p-1.5 flex items-center justify-center overflow-hidden">
                  <img
                    src={option.image.src}
                    alt={option.image.alt}
                    className="w-full h-full object-contain"
                  />
                </div>
              )}

              <span className="text-base sm:text-xl lg:text-2xl font-semibold leading-snug">
                {option.text}
              </span>

              {hasAnswered && isCorrectOption && !hasOptionImages && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                >
                  <CheckCircle2 className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-700 shrink-0" aria-hidden="true" />
                </motion.span>
              )}
              {hasAnswered && isSelected && !isCorrectOption && !hasOptionImages && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                >
                  <XCircle className="w-6 h-6 sm:w-7 sm:h-7 text-red-700 shrink-0" aria-hidden="true" />
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </div>

      {hasAnswered && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 360, damping: 26 }}
          aria-live="polite"
          className={`rounded-2xl border p-3.5 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-3.5 ${
            isCorrectSelection
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-red-50 border-red-200 text-red-950'
          }`}
        >
          <div className="flex items-start gap-2.5 sm:gap-3 flex-1 min-w-0">
            {isCorrectSelection ? (
              <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-700 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-700 shrink-0 mt-0.5" />
            )}

            <div className="space-y-1 min-w-0">
              <p className="text-base sm:text-xl font-bold leading-snug">
                {isCorrectSelection
                  ? 'Correct!'
                  : `Incorrect! The correct answer is ${correctOption?.text ?? ''}.`}
              </p>

              {question.explanation && (
                <p className="text-sm sm:text-base lg:text-lg leading-snug opacity-95">
                  {question.explanation}
                </p>
              )}
            </div>
          </div>

          <motion.button
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={onProceedNext}
            className="w-full md:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] sm:min-h-[52px] px-6 py-2.5 text-base sm:text-lg font-semibold text-white bg-[#0f2942] hover:bg-[#163a5c] rounded-xl transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0d9488]"
          >
            <span>{isLastQuestion ? 'View Score' : 'Next Question'}</span>
            <ArrowRight className="w-5 h-5" />
          </motion.button>
        </motion.div>
      )}
    </section>
  );
}
