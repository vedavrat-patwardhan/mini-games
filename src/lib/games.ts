import { z } from "zod";

export const GAME_SLUGS = [
  "angle",
  "rhythm",
  "count",
  "grid",
  "word",
] as const;

export type GameSlug = (typeof GAME_SLUGS)[number];

export type GameMode = "daily" | "practice" | "challenge";

export type GameMeta = {
  slug: GameSlug;
  title: string;
  short: string;
  maxScore: number;
};

export const GAMES: Record<GameSlug, GameMeta> = {
  angle: {
    slug: "angle",
    title: "Angle memory",
    short: "Memorize the arrow, then dial it back.",
    maxScore: 10,
  },
  rhythm: {
    slug: "rhythm",
    title: "Rhythm tap",
    short: "We pick a beat length — you tap it twice.",
    maxScore: 10,
  },
  count: {
    slug: "count",
    title: "Quick count",
    short: "How many dots did you see?",
    maxScore: 10,
  },
  grid: {
    slug: "grid",
    title: "Grid memory",
    short: "Cells flash — tap the same spots.",
    maxScore: 10,
  },
  word: {
    slug: "word",
    title: "Word flash",
    short: "Rebuild the word from scrambled letters.",
    maxScore: 10,
  },
};

const nameSchema = z
  .string()
  .trim()
  .min(1, "Name required")
  .max(24)
  .regex(/^[\p{L}\p{N} _.-]+$/u, "Letters, numbers, spaces, .-_ only");

export const submitScoreSchema = z.object({
  gameSlug: z.enum(GAME_SLUGS),
  score: z.number().finite().min(0).max(10),
  playerName: nameSchema,
  mode: z.enum(["daily", "practice", "challenge"]),
  seed: z.string().max(128).optional().nullable(),
});

export type SubmitScoreInput = z.infer<typeof submitScoreSchema>;

export function sanitizePlayerName(raw: string): string {
  return raw.replace(/\s+/g, " ").trim().slice(0, 24);
}

export function validateSubmittedScore(
  slug: GameSlug,
  score: number,
): { ok: true } | { ok: false; error: string } {
  const { maxScore } = GAMES[slug];
  if (!Number.isFinite(score) || score < 0 || score > maxScore) {
    return { ok: false, error: "Invalid score" };
  }
  return { ok: true };
}

export function isGameSlug(s: string): s is GameSlug {
  return (GAME_SLUGS as readonly string[]).includes(s);
}
