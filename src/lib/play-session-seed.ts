import type { GameMode } from "@/lib/games";
import { dailySeedUtc } from "@/lib/rng";

export function readUrlSeed(
  params: { get: (name: string) => string | null } | null,
): string | null {
  if (!params) return null;
  const raw = params.get("seed");
  if (raw == null || !raw.trim()) return null;
  const t = raw.trim();
  try {
    return decodeURIComponent(t);
  } catch {
    return t;
  }
}

export function buildChallengeGameUrl(
  origin: string,
  gameSlug: string,
  seed: string,
): string {
  const u = new URL(`/games/${gameSlug}`, origin);
  u.searchParams.set("seed", seed);
  return u.toString();
}

/**
 * Canonical seed for a play session (leaderboard + brain).
 * URL seed always wins so shared links reproduce the same run.
 */
export function buildPlaySessionSeed(opts: {
  urlSeed: string | null;
  mode: GameMode;
  sessionKey: number;
  challengeFallback: string;
}): string {
  if (opts.urlSeed && opts.urlSeed.length > 0) return opts.urlSeed;
  if (opts.mode === "daily") return dailySeedUtc();
  if (opts.mode === "challenge") return opts.challengeFallback;
  return `practice-${opts.sessionKey}-${makeRunId()}`;
}

function makeRunId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
