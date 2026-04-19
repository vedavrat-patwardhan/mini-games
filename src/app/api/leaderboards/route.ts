import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { GAME_SLUGS, isGameSlug } from "@/lib/games";
import { fetchLeaderboard } from "@/lib/leaderboard-queries";

export async function GET(req: Request) {
  if (!db) {
    return NextResponse.json(
      { error: "Database not configured", rows: [] },
      { status: 503 },
    );
  }

  const { searchParams } = new URL(req.url);
  const game = searchParams.get("game") ?? "";
  const window = searchParams.get("window") === "all" ? "all" : "daily";

  if (!isGameSlug(game)) {
    return NextResponse.json(
      { error: "Invalid game", allowed: GAME_SLUGS },
      { status: 400 },
    );
  }

  const rows = await fetchLeaderboard(db, game, window);
  return NextResponse.json({ rows });
}
