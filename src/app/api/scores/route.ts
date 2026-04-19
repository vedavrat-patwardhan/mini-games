import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  sanitizePlayerName,
  submitScoreSchema,
  validateSubmittedScore,
} from "@/lib/games";
import { normalizeScoreOutOf10 } from "@/lib/score-format";
import { scores } from "@/lib/schema";

export async function POST(req: Request) {
  if (!db) {
    return NextResponse.json(
      { error: "Database not configured" },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = submitScoreSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.flatten().fieldErrors },
      { status: 400 },
    );
  }

  const { gameSlug, playerName, mode, seed } = parsed.data;
  const score = normalizeScoreOutOf10(parsed.data.score);
  const name = sanitizePlayerName(playerName);
  const nameCheck = submitScoreSchema.shape.playerName.safeParse(name);
  if (!nameCheck.success) {
    return NextResponse.json({ error: "Invalid name" }, { status: 400 });
  }

  const scoreOk = validateSubmittedScore(gameSlug, score);
  if (!scoreOk.ok) {
    return NextResponse.json({ error: scoreOk.error }, { status: 400 });
  }

  const [row] = await db
    .insert(scores)
    .values({
      gameSlug,
      score,
      playerName: name,
      mode,
      seed: seed ?? null,
    })
    .returning({ id: scores.id });

  return NextResponse.json({ id: row?.id });
}
