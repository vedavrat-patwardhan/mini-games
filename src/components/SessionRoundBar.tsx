"use client";

import { ROUNDS_PER_SESSION } from "@/lib/game-brain";

type Props = {
  completedRounds: number;
  sessionComplete: boolean;
};

export function SessionRoundBar({ completedRounds, sessionComplete }: Props) {
  const labelRound = sessionComplete
    ? ROUNDS_PER_SESSION
    : Math.min(completedRounds + 1, ROUNDS_PER_SESSION);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="text-xs font-medium uppercase tracking-wider text-muted">
        Round {labelRound} / {ROUNDS_PER_SESSION}
      </p>
      <ol className="flex gap-1.5" aria-label="Round progress">
        {Array.from({ length: ROUNDS_PER_SESSION }, (_, i) => {
          const done = sessionComplete || i < completedRounds;
          const active =
            !sessionComplete && i === completedRounds && completedRounds < ROUNDS_PER_SESSION;
          return (
            <li
              key={i}
              className={`h-2 w-6 rounded-full transition-colors ${
                done
                  ? "bg-accent"
                  : active
                    ? "bg-accent/45 ring-2 ring-ring/40"
                    : "bg-border"
              }`}
            />
          );
        })}
      </ol>
    </div>
  );
}
