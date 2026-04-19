import type { Metadata } from "next";
import { GAMES, GAME_SLUGS } from "@/lib/games";

export const metadata: Metadata = {
  title: "Scoring",
};

export default function ScoringPage() {
  return (
    <main className="mx-auto max-w-2xl flex-1 px-4 py-10">
      <h1 className="font-display text-3xl font-semibold text-fg">
        How scoring works
      </h1>
      <p className="mt-5 max-w-prose text-sm leading-relaxed text-muted">
        Each session is <strong className="text-fg">five rounds</strong>. Every
        round earns a score <strong className="text-fg">out of 10</strong>{" "}
        (decimals allowed). Your leaderboard entry is the{" "}
        <strong className="text-fg">average</strong> across those five rounds.
        Later rounds give you less memorization time and apply stricter grading
        (same mistake costs more).
      </p>
      <ul className="mt-10 max-w-prose space-y-8 text-sm leading-relaxed text-muted">
        {GAME_SLUGS.map((slug) => {
          const g = GAMES[slug];
          const detail =
            slug === "angle"
              ? "Angular error is scaled by round strictness; identical guesses score lower on harder rounds."
              : slug === "rhythm"
                ? "Tap spacing error vs. the pulse pair; allowable window shrinks as strictness rises."
                : slug === "count"
                  ? "Dot flashes shorten and count ranges widen; off-by-one hurts more late-game."
                  : slug === "grid"
                    ? "3×3 with four targets early; later rounds jump to 4×4 with five targets. Misses are penalized harder when strictness is high."
                    : "Words grow longer and flashes shorter; edit distance is weighted more harshly in later rounds.";
          return (
            <li key={slug}>
              <h2 className="font-display text-lg font-semibold text-fg">
                {g.title}
              </h2>
              <p className="mt-2">{g.short}</p>
              <p className="mt-2 text-muted/90">{detail}</p>
            </li>
          );
        })}
      </ul>
      <p className="mt-12 text-sm text-muted">
        Leaderboards are for fun and are not strongly authenticated — treat them
        as casual, not competitive certification.
      </p>
    </main>
  );
}
