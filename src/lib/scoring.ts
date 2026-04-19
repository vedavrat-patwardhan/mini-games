import { normalizeScoreOutOf10 } from "./score-format";

/** `dist` is shortest angular distance in degrees (0–180). Perfect = 10. */
export function scoreFromAngleDistance(
  dist: number,
  strictness = 1,
): number {
  const adjusted = Math.min(Math.max(dist, 0) * strictness, 180);
  return normalizeScoreOutOf10(10 * (1 - adjusted / 180));
}

export function angleDistanceDegrees(target: number, guess: number): number {
  const d = Math.abs(guess - target) % 360;
  return Math.min(d, 360 - d);
}

/** `errorMs` = |actual − target|. */
export function scoreFromMsError(errorMs: number, strictness = 1): number {
  const maxErr = 1080 / strictness;
  return normalizeScoreOutOf10(
    10 * (1 - Math.min(errorMs, maxErr) / maxErr),
  );
}

export function scoreFromCountError(error: number, strictness = 1): number {
  const maxErr = 6.5 / strictness;
  return normalizeScoreOutOf10(
    10 * (1 - Math.min(error, maxErr) / maxErr),
  );
}

export function scoreFromGridHits(
  hits: number,
  total: number,
  strictness = 1,
): number {
  if (total <= 0) return 0;
  const miss = total - hits;
  const penalized = Math.max(0, hits - miss * (strictness - 1) * 0.45);
  return normalizeScoreOutOf10((penalized / total) * 10);
}

export function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[] = Array(n + 1)
    .fill(0)
    .map((_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j < n + 1; j++) {
      const tmp = dp[j]!;
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j]! + 1, dp[j - 1]! + 1, prev + cost);
      prev = tmp;
    }
  }
  return dp[n]!;
}

export function scoreFromWordGuess(
  target: string,
  guess: string,
  strictness = 1,
): number {
  const t = target.toLowerCase();
  const g = guess.toLowerCase().trim();
  if (t === g) return 10;
  const d = editDistance(t, g);
  const maxLen = Math.max(t.length, g.length, 1);
  const step = 10 / maxLen;
  const effD = Math.min(d * strictness, maxLen + 3);
  return normalizeScoreOutOf10(Math.max(0, 10 - effD * step));
}
