import { and, desc, eq, gte } from "drizzle-orm";
import type { db as DbType } from "./db";
import { scores } from "./schema";
import type { GameSlug } from "./games";

export type LeaderboardWindow = "daily" | "all";

type Database = NonNullable<typeof DbType>;

function startOfUtcDay(d = new Date()): Date {
  return new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 0, 0, 0, 0),
  );
}

export async function fetchLeaderboard(
  database: Database,
  game: GameSlug,
  window: LeaderboardWindow,
  limit = 50,
) {
  const start =
    window === "daily" ? startOfUtcDay() : new Date(0);

  return database
    .select({
      id: scores.id,
      playerName: scores.playerName,
      score: scores.score,
      mode: scores.mode,
      createdAt: scores.createdAt,
    })
    .from(scores)
    .where(
      and(eq(scores.gameSlug, game), gte(scores.createdAt, start)),
    )
    .orderBy(desc(scores.score), desc(scores.createdAt))
    .limit(limit);
}
