"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { GameLinkHint } from "@/components/GameLinkHint";
import { GamePostScore } from "@/components/GamePostScore";
import { ModePicker } from "@/components/ModePicker";
import { SessionRoundBar } from "@/components/SessionRoundBar";
import {
  GameSessionBrain,
  ROUNDS_PER_SESSION,
  averageSessionScore,
} from "@/lib/game-brain";
import { GAMES, type GameMode } from "@/lib/games";
import { createRng } from "@/lib/rng";
import { formatScoreOutOf10 } from "@/lib/score-format";
import { scoreFromCountError } from "@/lib/scoring";
import {
  buildPlaySessionSeed,
  readUrlSeed,
} from "@/lib/play-session-seed";
import { useChallengeModeFromUrl } from "@/hooks/use-challenge-mode-from-url";

const meta = GAMES.count;

function randomId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function CountGame() {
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
  const sessionSeedRef = useRef("");

  const brainRef = useRef<GameSessionBrain | null>(null);
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  const [roundScores, setRoundScores] = useState<number[]>([]);
  const [finalAvg, setFinalAvg] = useState(0);

  const [subPhase, setSubPhase] = useState<"memorize" | "input">("memorize");
  const [memorizeMs, setMemorizeMs] = useState(900);
  const [strictness, setStrictness] = useState(1);
  const [count, setCount] = useState(7);
  const [guess, setGuess] = useState(7);
  const [dots, setDots] = useState<{ x: number; y: number }[]>([]);

  const beginRound = useCallback((roundIndex: number) => {
    const b = brainRef.current;
    if (!b) return;
    const d = b.difficulty(roundIndex);
    setMemorizeMs(d.memorizeMs);
    setStrictness(d.strictness);
    const n = b.pickCount(roundIndex);
    setCount(n);
    setGuess(n);
    const rng = createRng(
      `${sessionSeedRef.current}|count-dots|${roundIndex}`,
    );
    const positions: { x: number; y: number }[] = [];
    for (let i = 0; i < n; i++) {
      positions.push({
        x: rng.int(8, 92),
        y: rng.int(8, 92),
      });
    }
    setDots(positions);
    setSubPhase("memorize");
  }, []);

  const startSession = useCallback(() => {
    const s = buildPlaySessionSeed({
      urlSeed,
      mode,
      sessionKey,
      challengeFallback,
    });
    sessionSeedRef.current = s;
    setActiveSessionSeed(s);
    brainRef.current = new GameSessionBrain("count", s);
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

  function finish() {
    const err = Math.abs(guess - count);
    const s = scoreFromCountError(err, strictness);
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
    sessionSeedRef.current = "";
    brainRef.current = null;
  }

  const busy = sessionActive && !sessionComplete;
  const completedRounds = roundScores.length;
  const guessMin = 3;
  const guessMax = 16;

  return (
    <main className="mx-auto w-full max-w-lg px-4 py-10">
      <p className="text-xs font-semibold uppercase tracking-widest text-accent">
        {meta.title}
      </p>
      <h1 className="font-display mt-2 text-3xl font-semibold tracking-tight text-fg">
        Quick count
      </h1>
      <p className="mt-3 max-w-prose text-muted">{meta.short}</p>
      <p className="mt-2 text-sm text-muted">
        Five rounds — flashes shorten and counts spread wider.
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

      <div className="mt-8 flex min-h-[280px] flex-col items-center justify-center rounded-3xl border border-border bg-card p-6 shadow-sm">
        {!sessionActive && !sessionComplete ? (
          <button
            type="button"
            onClick={startSession}
            className="rounded-full bg-accent px-8 py-3 text-sm font-semibold text-accent-fg shadow-md transition hover:opacity-95"
          >
            Start session (5 rounds)
          </button>
        ) : null}

        {sessionActive && !sessionComplete && subPhase === "memorize" ? (
          <div
            className="relative h-52 w-full max-w-xs rounded-2xl bg-bg ring-1 ring-border"
            aria-hidden
          >
            {dots.map((d, i) => (
              <div
                key={i}
                className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
                style={{ left: `${d.x}%`, top: `${d.y}%` }}
              />
            ))}
          </div>
        ) : null}

        {sessionActive && !sessionComplete && subPhase === "input" ? (
          <div className="w-full space-y-6">
            <p className="text-center text-sm text-muted">
              How many dots? ({guess})
            </p>
            <input
              type="range"
              min={guessMin}
              max={guessMax}
              value={guess}
              onChange={(e) => setGuess(Number(e.target.value))}
              className="h-2 w-full cursor-pointer accent-[var(--accent)]"
            />
            <button
              type="button"
              onClick={finish}
              className="w-full rounded-xl bg-fg py-2.5 text-sm font-semibold text-bg"
            >
              Lock in
            </button>
          </div>
        ) : null}

        {sessionComplete ? (
          <div className="w-full space-y-5">
            <p className="font-display text-center text-3xl font-bold tabular-nums text-fg">
              {formatScoreOutOf10(finalAvg)}
              <span className="text-lg font-medium text-muted"> / 10</span>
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
              gameSlug="count"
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
                href="/leaderboards/count"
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
