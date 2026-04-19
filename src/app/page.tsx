import Link from "next/link";
import { GAMES, GAME_SLUGS } from "@/lib/games";

export default function HomePage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12">
      <h1 className="font-display max-w-xl text-4xl font-semibold leading-tight tracking-tight text-fg sm:text-5xl">
        Five quick challenges
      </h1>
      <p className="mt-6 max-w-prose text-lg leading-relaxed text-muted">
        Each game runs <strong className="text-fg">five rounds</strong> per
        session — difficulty ramps up with less time and stricter scoring. Your
        leaderboard entry is the <strong className="text-fg">session average</strong>{" "}
        out of 10. Daily mode shares one seed per UTC day; challenge links sync
        the exact puzzle set.
      </p>

      <ul className="mt-14 grid gap-5 sm:grid-cols-2">
        {GAME_SLUGS.map((slug) => {
          const g = GAMES[slug];
          return (
            <li key={slug}>
              <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-sm transition hover:border-accent/35 hover:shadow-md">
                <Link href={`/games/${slug}`} className="block flex-1 p-6">
                  <h2 className="font-display text-xl font-semibold text-fg">
                    {g.title}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {g.short}
                  </p>
                  <span className="mt-5 inline-flex items-center text-sm font-semibold text-accent">
                    Play
                    <span className="ml-1" aria-hidden>
                      →
                    </span>
                  </span>
                </Link>
                <div className="border-t border-border px-6 py-3">
                  <Link
                    href={`/leaderboards/${slug}`}
                    className="text-sm font-medium text-muted hover:text-fg"
                  >
                    Leaderboard
                  </Link>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
