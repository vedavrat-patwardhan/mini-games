"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { GameLinkHint } from "@/components/GameLinkHint";
import { GamePostScore } from "@/components/GamePostScore";
import { ModePicker } from "@/components/ModePicker";
import { SessionRoundBar } from "@/components/SessionRoundBar";
import type { GridSpec } from "@/lib/game-brain";
import {
  GameSessionBrain,
  ROUNDS_PER_SESSION,
  averageSessionScore,
} from "@/lib/game-brain";
import { GAMES, type GameMode } from "@/lib/games";
import { formatScoreOutOf10 } from "@/lib/score-format";
import { scoreFromGridHits } from "@/lib/scoring";
import {
  buildPlaySessionSeed,
  readUrlSeed,
} from "@/lib/play-session-seed";
import { useChallengeModeFromUrl } from "@/hooks/use-challenge-mode-from-url";

const meta = GAMES.grid;

function randomId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function GridGame() {
  const search = useSearchParams();
  const urlSeed = readUrlSeed(search);
  const linkLocked = Boolean(urlSeed);

  const [mode, setMode] = useState<GameMode>("practice");
  useChallengeModeFromUrl(urlSeed, setMode);
  const [sessionKey, setSessionKey] = useState(0);
  const [challengeFallback] = useState(() => randomId());
  const [activeSessionSeed, setActiveSessionSeed] = useState<string | null>(
    null,
  );

  const brainRef = useRef<GameSessionBrain | null>(null);
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [roundScores, setRoundScores] = useState<number[]>([]);
  const [finalAvg, setFinalAvg] = useState(0);

  const [subPhase, setSubPhase] = useState<"memorize" | "input">("memorize");
  const [memorizeMs, setMemorizeMs] = useState(5200);
  const [strictness, setStrictness] = useState(1);
  const [spec, setSpec] = useState<GridSpec>({
    size: 3,
    pick: 4,
    targets: [],
  });
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [hits, setHits] = useState(0);

  const cells = spec.size * spec.size;

  const beginRound = useCallback((roundIndex: number) => {
    const b = brainRef.current;
    if (!b) return;
    const d = b.difficulty(roundIndex);
    setMemorizeMs(d.memorizeMs);
    setStrictness(d.strictness);
    const g = b.pickGrid(roundIndex);
    setSpec(g);
    setPicked(new Set());
    setSubPhase("memorize");
  }, []);

  const startSession = useCallback(() => {
    const s = buildPlaySessionSeed({
      urlSeed,
      mode,
      sessionKey,
      challengeFallback,
    });
    setActiveSessionSeed(s);
    brainRef.current = new GameSessionBrain("grid", s);
    setRoundScores([]);
    setSessionComplete(false);
    setFinalAvg(0);
    setSessionActive(true);
    beginRound(0);
  }, [urlSeed, mode, sessionKey, challengeFallback, beginRound]);

  useEffect(() => {
    if (!sessionActive || sessionComplete) return;
    if (subPhase !== "memorize") return;
    const t = window.setTimeout(() => setSubPhase("input"), memorizeMs);
    return () => window.clearTimeout(t);
  }, [sessionActive, sessionComplete, subPhase, memorizeMs]);

  function toggleCell(i: number) {
    if (subPhase !== "input" || !sessionActive || sessionComplete) return;
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else if (next.size < spec.pick) next.add(i);
      return next;
    });
  }

  function finish() {
    let h = 0;
    for (const t of spec.targets) {
      if (picked.has(t)) h++;
    }
    setHits(h);
    const s = scoreFromGridHits(h, spec.pick, strictness);
    setRoundScores((prev) => {
      const next = [...prev, s];
      if (next.length >= ROUNDS_PER_SESSION) {
        setSessionComplete(true);
        setSessionActive(false);
        setFinalAvg(averageSessionScore(next));
      } else {
        beginRound(next.length);
      }
      return next;
    });
  }

  function resetSession() {
    setSessionKey((k) => k + 1);
    setSessionActive(false);
    setSessionComplete(false);
    setRoundScores([]);
    setActiveSessionSeed(null);
    brainRef.current = null;
  }

  const busy = sessionActive && !sessionComplete;
  const completedRounds = roundScores.length;

  return (
    <main className="mx-auto w-full max-w-lg px-4 py-10">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">
        {meta.title}
      </p>
      <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-fg">
        Grid memory
      </h1>
      <p className="mt-3 max-w-prose text-muted">{meta.short}</p>
      <p className="mt-2 text-sm text-muted">
        Five rounds — later rounds use a 4×4 grid with five targets and less
        preview time.
      </p>

      <div className="mt-8 space-y-4">
        <GameLinkHint active={linkLocked} />
        <ModePicker
          mode={mode}
          onChange={(m) => {
            setMode(m);
            resetSession();
          }}
          disabled={busy}
          lockDailyPractice={linkLocked}
        />
        {(sessionActive || sessionComplete) && (
          <SessionRoundBar
            completedRounds={completedRounds}
            sessionComplete={sessionComplete}
          />
        )}
      </div>

      <div className="mt-8 flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-border bg-card p-6 shadow-sm">
        {!sessionActive && !sessionComplete ? (
          <button
            type="button"
            onClick={startSession}
            className="rounded-full bg-accent px-8 py-3 text-sm font-semibold text-accent-fg shadow-md transition hover:opacity-95"
          >
            Start session (5 rounds)
          </button>
        ) : null}

        {sessionActive &&
        !sessionComplete &&
        (subPhase === "memorize" || subPhase === "input") ? (
          <div
            className="grid w-full max-w-[280px] gap-2"
            style={{
              gridTemplateColumns: `repeat(${spec.size}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: cells }, (_, i) => {
              const isTarget = spec.targets.includes(i);
              const showFlash = subPhase === "memorize" && isTarget;
              const isPicked = picked.has(i);
              const base =
                "flex aspect-square min-h-[44px] items-center justify-center rounded-xl text-sm font-medium transition-colors";
              const cls = showFlash
                ? `${base} bg-accent/25 ring-2 ring-accent`
                : `${base} bg-bg ring-1 ring-border ${
                    subPhase === "input" && isPicked ? "ring-2 ring-accent" : ""
                  }`;
              return (
                <button
                  key={i}
                  type="button"
                  className={cls}
                  onClick={() => toggleCell(i)}
                  disabled={subPhase === "memorize"}
                />
              );
            })}
          </div>
        ) : null}

        {sessionActive && !sessionComplete && subPhase === "input" ? (
          <div className="mt-6 w-full max-w-xs space-y-3">
            <p className="text-center text-sm text-muted">
              Selected {picked.size}/{spec.pick}
            </p>
            <button
              type="button"
              disabled={picked.size !== spec.pick}
              onClick={finish}
              className="w-full rounded-xl bg-fg py-2.5 text-sm font-semibold text-bg disabled:opacity-45"
            >
              Submit
            </button>
          </div>
        ) : null}

        {sessionComplete ? (
          <div className="mt-4 w-full space-y-5">
            <p className="font-display text-center text-3xl font-bold tabular-nums text-fg">
              {formatScoreOutOf10(finalAvg)}
              <span className="text-lg font-medium text-muted"> / 10</span>
            </p>
            <p className="text-center text-sm text-muted">
              Last grid: {hits}/{spec.pick} correct
            </p>
            <ul className="flex flex-wrap justify-center gap-2 text-xs text-muted">
              {roundScores.map((s, i) => (
                <li
                  key={i}
                  className="rounded-lg bg-bg px-2 py-1 ring-1 ring-border tabular-nums"
                >
                  R{i + 1}: {formatScoreOutOf10(s)}
                </li>
              ))}
            </ul>
            <GamePostScore
              gameSlug="grid"
              score={finalAvg}
              mode={mode}
              seed={activeSessionSeed}
            />
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetSession}
                className="rounded-xl border border-border px-4 py-2 text-sm font-medium"
              >
                New session
              </button>
              <Link
                href="/leaderboards/grid"
                className="rounded-xl border border-border px-4 py-2 text-sm font-medium"
              >
                Leaderboard
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}
