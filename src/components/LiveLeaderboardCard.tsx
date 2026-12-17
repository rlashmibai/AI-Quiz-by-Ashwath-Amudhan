'use client';

import { Award, Crown, Medal, Trophy } from 'lucide-react';
import { LeaderboardEntry } from '@/lib/leaderboard';

interface LiveLeaderboardCardProps {
  entries: LeaderboardEntry[];
  loading: boolean;
  errorMessage?: string | null;
  highlightEntryId?: string | null;
  compact?: boolean;
}

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span
        className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center shadow-xs shrink-0"
        title="Rank #1"
      >
        <Crown className="w-4 h-4" aria-hidden="true" />
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span
        className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-500 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center shadow-xs shrink-0"
        title="Rank #2"
      >
        <Medal className="w-4 h-4" aria-hidden="true" />
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span
        className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-700 text-white font-extrabold text-xs sm:text-sm flex items-center justify-center shadow-xs shrink-0"
        title="Rank #3"
      >
        <Award className="w-4 h-4" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs sm:text-sm flex items-center justify-center tabular-nums shrink-0">
      {rank}
    </span>
  );
}

export function LiveLeaderboardCard({
  entries,
  loading,
  errorMessage,
  highlightEntryId,
  compact = false,
}: LiveLeaderboardCardProps) {
  return (
    <section
      aria-label="Live Booth Leaderboard"
      className="rounded-2xl border border-slate-200/90 bg-white shadow-xs overflow-hidden"
    >
      <div className="px-4 py-3 sm:px-5 sm:py-3.5 bg-gradient-to-r from-[#0f2942] to-[#134e4a] text-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Trophy className="w-5 h-5 text-amber-300 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <h3 className="font-display text-base sm:text-lg font-bold leading-tight truncate">
              Live Booth Leaderboard
            </h3>
            <p className="text-[11px] sm:text-xs text-teal-200 font-medium">
              All-Time Top 10 Scores
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-teal-100 shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
          <span>Live</span>
        </div>
      </div>

      <div className={compact ? 'p-2.5 sm:p-3' : 'p-3 sm:p-4'}>
        {loading ? (
          <div className="space-y-2 py-2" aria-busy="true">
            {[1, 2, 3, 4].map((row) => (
              <div
                key={row}
                className="h-10 rounded-xl bg-slate-100 animate-pulse"
              />
            ))}
          </div>
        ) : errorMessage ? (
          <div className="py-5 px-3 text-center text-xs sm:text-sm text-slate-600">
            Unable to load live scores right now. Scores sync automatically once connected.
          </div>
        ) : entries.length === 0 ? (
          <div className="py-6 px-3 text-center space-y-1">
            <p className="text-sm sm:text-base font-bold text-[#0f2942]">
              No scores yet!
            </p>
            <p className="text-xs sm:text-sm text-slate-500">
              Complete the quiz to claim the #1 spot on the Live Booth Leaderboard.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {entries.map((entry, idx) => {
              const rank = idx + 1;
              const isCurrentPlayer = Boolean(highlightEntryId && entry.id === highlightEntryId);

              return (
                <div
                  key={entry.id}
                  className={`flex items-center justify-between gap-2.5 sm:gap-3 px-2.5 py-2 sm:px-3 sm:py-2.5 rounded-xl transition-colors ${
                    isCurrentPlayer
                      ? 'bg-teal-50/90 ring-1 ring-teal-300'
                      : rank === 1
                      ? 'bg-amber-50/50'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                    <RankBadge rank={rank} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-bold text-sm sm:text-base text-[#0f2942] truncate">
                          {entry.playerName}
                        </span>
                        {isCurrentPlayer && (
                          <span className="text-[11px] font-extrabold uppercase tracking-wide text-[#0d9488] shrink-0">
                            (You)
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] sm:text-xs font-medium text-slate-500 truncate">
                        {entry.tierTitle}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="font-display text-base sm:text-lg font-extrabold text-[#0f2942] tabular-nums leading-tight">
                      {entry.score} / 100
                    </div>
                    <div className="text-[11px] font-semibold text-slate-500 tabular-nums">
                      {entry.earnedPoints} / {entry.maxPoints} pts
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
