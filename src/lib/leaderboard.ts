'use client';

import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { AchievementTier, getAchievementTier } from './achievements';
import { db } from './firebase';
import { handleFirestoreError, OperationType } from './firestoreErrors';

const LEADERBOARD_COLLECTION = 'leaderboard_entries';

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  earnedPoints: number;
  maxPoints: number;
  tierId: AchievementTier['id'];
  tierTitle: string;
  createdAtMs: number;
}

export interface SubmitScoreInput {
  playerName: string;
  score: number;
  earnedPoints: number;
  maxPoints: number;
}

export function sanitizePlayerName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, 40);
}

export async function submitLeaderboardScore(input: SubmitScoreInput): Promise<string> {
  const safeName = sanitizePlayerName(input.playerName);
  if (!safeName) {
    throw new Error('Player name is required before saving score.');
  }

  const safeScore = Math.min(100, Math.max(0, Math.round(input.score)));
  const safeMaxPoints = Math.min(210, Math.max(10, Math.round(input.maxPoints)));
  const safeEarnedPoints = Math.min(safeMaxPoints, Math.max(0, Math.round(input.earnedPoints)));
  const tier = getAchievementTier(safeScore);

  try {
    const docRef = await addDoc(collection(db, LEADERBOARD_COLLECTION), {
      playerName: safeName,
      score: safeScore,
      earnedPoints: safeEarnedPoints,
      maxPoints: safeMaxPoints,
      tierId: tier.id,
      tierTitle: tier.title,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, LEADERBOARD_COLLECTION);
  }
}

export function subscribeTopLeaderboard(
  onEntries: (entries: LeaderboardEntry[]) => void,
  onError?: (error: Error) => void
): () => void {
  const topQuery = query(
    collection(db, LEADERBOARD_COLLECTION),
    orderBy('score', 'desc'),
    limit(30)
  );

  return onSnapshot(
    topQuery,
    (snapshot) => {
      const items: LeaderboardEntry[] = snapshot.docs.map((docSnap) => {
        const data = docSnap.data();
        const ts = data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : Date.now();
        return {
          id: docSnap.id,
          playerName: typeof data.playerName === 'string' ? data.playerName : 'Player',
          score: typeof data.score === 'number' ? data.score : 0,
          earnedPoints: typeof data.earnedPoints === 'number' ? data.earnedPoints : 0,
          maxPoints: typeof data.maxPoints === 'number' ? data.maxPoints : 210,
          tierId: (typeof data.tierId === 'string' ? data.tierId : 'explorer') as AchievementTier['id'],
          tierTitle: typeof data.tierTitle === 'string' ? data.tierTitle : 'AI Explorer',
          createdAtMs: ts,
        };
      });

      items.sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        if (b.earnedPoints !== a.earnedPoints) return b.earnedPoints - a.earnedPoints;
        return a.createdAtMs - b.createdAtMs;
      });

      onEntries(items.slice(0, 10));
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, LEADERBOARD_COLLECTION);
      } catch (wrapped) {
        if (onError && wrapped instanceof Error) {
          onError(wrapped);
        }
      }
    }
  );
}
