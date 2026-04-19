# QA findings (end-user flows) — 2026-04-18

Tested against `http://localhost:3000` (cursor browser + code review).

## Issues observed

### 1. Challenge / share link did not change the puzzle (critical)

- **Repro**: Open `/games/angle?seed=mychallenge123` while **Practice** is selected (default). Click **Start session**.
- **Expected**: Puzzles are derived from `mychallenge123` so friends get the same five rounds.
- **Actual**: `effectiveSeed` was `practice-${sessionKey}` because Practice ignored `?seed=`.
- **Fix**: If `?seed=` is present, it always wins for the play session; `useChallengeModeFromUrl` syncs the mode picker to **Challenge**; Daily/Practice are disabled via `ModePicker` `lockDailyPractice` (Challenge stays enabled); build share URLs with `origin + /games/{slug}?seed=…` (encoded).

### 2. “Same questions” / low uniqueness

- **Practice**: Seed was only `practice-${sessionKey}` so every new session with the same key could repeat the same five puzzles until the user hit “New session” / mode change.
- **Within session**: Anti-repeat could still fall back to duplicates when attempts exhausted; angle buckets were coarse.
- **Fix**: Each **Practice** start appends a random run id: `practice-{sessionKey}-{runId}`. Stricter separation for angles, no duplicate counts in a session, wider rhythm spacing checks, larger word pool.

### 3. Games felt too easy

- Memorize windows stayed long; strictness ramp was modest.
- **Fix**: Lower memorize floors, steeper strictness curve (up to ~1.95× on round 5), slightly harsher default scoring sensitivity (see `scoring.ts`).

### 4. Copy link could inherit wrong query string

- **Repro**: Copy from a URL that already had extra params; old logic cloned `window.location.href` then set pathname.
- **Fix**: Always compose `new URL(\`/games/${slug}\`, origin)` and set only `seed`.

### 5. Not retested in this pass (follow-up)

- Full leaderboard `POST /api/scores` against production DB.
- AdSense slots with real client/slot IDs.
- Long mobile sessions / background tab timers.

## Resolution summary

| Area            | Change                                                                 |
|-----------------|------------------------------------------------------------------------|
| Seed resolution | `readUrlSeed` + `buildPlaySessionSeed` in `src/lib/play-session-seed.ts` |
| Games           | `activeSessionSeed` set at session start; brain always uses that value |
| Share URL       | `GamePostScore` builds clean URLs with encoded `seed`                  |
| Difficulty      | `GameSessionBrain` memorize/strictness tuned; stronger de-duplication  |
| Scoring         | Slightly tighter curves for angle / rhythm / count |
| Words           | Expanded `WORD_BANK`                                                   |
