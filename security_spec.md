# Security Specification for Live Booth Leaderboard

## 1. Data Invariants
1. Leaderboard entries live in `/leaderboard_entries/{entryId}` and contain zero PII (only display name, score, raw points, tier, and server timestamp).
2. `playerName` must be a non-empty string between 1 and 40 characters.
3. `score` must be an integer between 0 and 100; `earnedPoints` between 0 and 210; `maxPoints` between 10 and 210.
4. `tierId` must belong to the fixed allowlist `['explorer', 'beginner', 'learner', 'enthusiast', 'expert', 'champion']`.
5. `createdAt` must strictly equal `request.time` (server timestamp).
6. List queries must be bounded (`limit <= 30`), preventing unbounded collection scraping.
7. Entries are immutable once created (`allow update: if false;`), and only the verified admin can delete entries.

## 2. Adversarial Payloads Rejected by Rules
1. Missing required field (`playerName` omitted).
2. Ghost/shadow field injected (`isAdmin: true` or `verified: true`).
3. Empty `playerName` (`""`).
4. Oversized `playerName` (> 40 chars).
5. Out-of-range score (`score: 999` or `score: -5`).
6. Non-integer score (`score: "100"` or `score: 99.5`).
7. Out-of-range `earnedPoints` (`earnedPoints: 5000`).
8. Invalid `tierId` (`tierId: "grandmaster"`).
9. Spoofed client timestamp (`createdAt: "2025-01-01T00:00:00Z"` instead of `serverTimestamp()`).
10. Invalid document ID injection (`entryId` > 128 chars or containing invalid symbols).
11. Score tampering update (`updateDoc` on existing entry).
12. Unbounded list scraping (`getDocs(collection(db, 'leaderboard_entries'))` with no `limit`).
