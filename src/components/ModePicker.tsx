"use client";

import type { GameMode } from "@/lib/games";

type Props = {
  mode: GameMode;
  onChange: (m: GameMode) => void;
  /** Disables all modes (e.g. mid-session). */
  disabled?: boolean;
  /** Disables Daily and Practice only (e.g. `?seed=` link challenge). */
  lockDailyPractice?: boolean;
};

export function ModePicker({
  mode,
  onChange,
  disabled = false,
  lockDailyPractice = false,
}: Props) {
  const btn =
    "rounded-full px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-45";
  const active = "bg-accent text-accent-fg shadow-sm";
  const idle =
    "bg-card text-muted ring-1 ring-border hover:bg-muted/30 hover:text-fg";

  const dDaily = disabled || lockDailyPractice;
  const dPractice = disabled || lockDailyPractice;
  const dChallenge = disabled;

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Game mode">
      <button
        type="button"
        disabled={dDaily}
        className={`${btn} ${mode === "daily" ? active : idle}`}
        onClick={() => onChange("daily")}
      >
        Daily
      </button>
      <button
        type="button"
        disabled={dPractice}
        className={`${btn} ${mode === "practice" ? active : idle}`}
        onClick={() => onChange("practice")}
      >
        Practice
      </button>
      <button
        type="button"
        disabled={dChallenge}
        className={`${btn} ${mode === "challenge" ? active : idle}`}
        onClick={() => onChange("challenge")}
      >
        Challenge
      </button>
    </div>
  );
}
