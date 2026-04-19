import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { GAMES, GAME_SLUGS, isGameSlug } from "@/lib/games";
import { fetchLeaderboard } from "@/lib/leaderboard-queries";
import { formatScoreOutOf10 } from "@/lib/score-format";

type Props = { params: Promise<{ game: string }> };

export default async function LeaderboardPage({ params }: Props) {
  const { game } = await params;
  if (!isGameSlug(game)) notFound();

  const meta = GAMES[game];

  if (!db) {
    return (
      <main className="mx-auto max-w-2xl flex-1 px-4 py-10">
        <h1 className="font-display text-2xl font-semibold text-fg">
          {meta.title} leaderboard
        </h1>
        <p className="mt-4 text-muted">
          Set{" "}
          <code className="rounded-lg bg-card px-1.5 py-0.5 text-fg ring-1 ring-border">
            DATABASE_URL
          </code>{" "}
          to enable leaderboards. See{" "}
          <code className="rounded-lg bg-card px-1.5 py-0.5 text-fg ring-1 ring-border">
            .env.example
          </code>
          .
        </p>
        <Link
          href={`/games/${game}`}
          className="mt-6 inline-block text-sm font-semibold text-accent"
        >
          ← Play {meta.title}
        </Link>
      </main>
    );
  }

  const [daily, allTime] = await Promise.all([
    fetchLeaderboard(db, game, "daily"),
    fetchLeaderboard(db, game, "all"),
  ]);

  return (
    <main className="mx-auto max-w-2xl flex-1 px-4 py-10">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">
        Leaderboards
      </p>
      <h1 className="font-display mt-2 text-3xl font-semibold text-fg">
        {meta.title}
      </h1>
      <p className="mt-3 text-sm text-muted">
        Session averages out of 10 (UTC day for &quot;Today&quot;).{" "}
        <Link href={`/games/${game}`} className="font-semibold text-accent">
          Play again
        </Link>
      </p>

      <section className="mt-10">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          Today
        </h2>
        <ol className="mt-3 divide-y divide-border rounded-2xl border border-border bg-card">
          {daily.length === 0 ? (
            <li className="px-4 py-6 text-sm text-muted">No scores yet.</li>
          ) : (
            daily.map((row, i) => (
              <li
                key={row.id}
                className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
              >
                <span className="tabular-nums text-muted">{i + 1}.</span>
                <span className="flex-1 truncate font-medium text-fg">
                  {row.playerName}
                </span>
                <span className="tabular-nums font-semibold text-fg">
                  {formatScoreOutOf10(row.score)}
                  <span className="font-normal text-muted"> /10</span>
                </span>
              </li>
            ))
          )}
        </ol>
      </section>

      <section className="mt-10">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted">
          All time
        </h2>
        <ol className="mt-3 divide-y divide-border rounded-2xl border border-border bg-card">
          {allTime.length === 0 ? (
            <li className="px-4 py-6 text-sm text-muted">No scores yet.</li>
          ) : (
            allTime.map((row, i) => (
              <li
                key={row.id}
                className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
              >
                <span className="tabular-nums text-muted">{i + 1}.</span>
                <span className="flex-1 truncate font-medium text-fg">
                  {row.playerName}
                </span>
                <span className="tabular-nums font-semibold text-fg">
                  {formatScoreOutOf10(row.score)}
                  <span className="font-normal text-muted"> /10</span>
                </span>
              </li>
            ))
          )}
        </ol>
      </section>

      <nav className="mt-10 text-sm text-muted">
        Other games:{" "}
        {GAME_SLUGS.filter((s) => s !== game).map((s, idx, arr) => (
          <span key={s}>
            <Link href={`/leaderboards/${s}`} className="font-medium text-accent">
              {GAMES[s].title}
            </Link>
            {idx < arr.length - 1 ? " · " : ""}
          </span>
        ))}
      </nav>
    </main>
  );
}
