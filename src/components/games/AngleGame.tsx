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
import { formatScoreOutOf10 } from "@/lib/score-format";
import { angleDistanceDegrees, scoreFromAngleDistance } from "@/lib/scoring";
import {
  buildPlaySessionSeed,
  readUrlSeed,
} from "@/lib/play-session-seed";
import { useChallengeModeFromUrl } from "@/hooks/use-challenge-mode-from-url";

const meta = GAMES.angle;

function randomId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function AngleGame() {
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
  const [memorizeMs, setMemorizeMs] = useState(5000);
  const [strictness, setStrictness] = useState(1);
  const [targetAngle, setTargetAngle] = useState(0);
  const [guess, setGuess] = useState(180);
  const beginRound = useCallback(
    (roundIndex: number) => {
      const b = brainRef.current;
      if (!b) return;
      const d = b.difficulty(roundIndex);
      setMemorizeMs(d.memorizeMs);
      setStrictness(d.strictness);
      setTargetAngle(b.pickAngle(roundIndex));
      setGuess(180);
      setSubPhase("memorize");
    },
    [],
  );

  const startSession = useCallback(() => {
    const s = buildPlaySessionSeed({
      urlSeed,
      mode,
      sessionKey,
      challengeFallback,
    });
    setActiveSessionSeed(s);
    brainRef.current = new GameSessionBrain("angle", s);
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

  function lockIn() {
    const err = angleDistanceDegrees(targetAngle, guess);
    const s = scoreFromAngleDistance(err, strictness);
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
        Memorize the angle
      </h1>
      <p className="mt-3 max-w-prose text-muted">{meta.short}</p>
      <p className="mt-2 text-sm text-muted">
        Five rounds per session — timing tightens and scoring gets stricter as
        you go.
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

      <div className="mt-8 flex min-h-[240px] flex-col items-center justify-center rounded-3xl border border-border bg-card p-6 shadow-sm">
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
          <div className="flex flex-col items-center gap-5">
            <p className="text-sm text-muted">Memorize this direction</p>
            <div
              className="flex h-36 w-36 items-center justify-center"
              aria-hidden
            >
              <div
                className="flex h-1.5 w-24 items-center justify-center rounded-full bg-accent"
                style={{ transform: `rotate(${targetAngle}deg)` }}
              />
            </div>
            <p className="text-xs tabular-nums text-muted">
              {(memorizeMs / 1000).toFixed(1)}s
            </p>
          </div>
        ) : null}

        {sessionActive && !sessionComplete && subPhase === "input" ? (
          <div className="w-full space-y-6">
            <p className="text-center text-sm text-muted">
              Match the arrow ({guess}°)
            </p>
            <label className="block text-center text-xs text-muted">
              <span className="sr-only">Angle</span>
              <input
                type="range"
                min={0}
                max={359}
                value={guess}
                onChange={(e) => setGuess(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-[var(--accent)]"
              />
            </label>
            <div className="flex justify-center">
              <div
                className="flex h-1.5 w-24 items-center justify-center rounded-full bg-muted"
                style={{ transform: `rotate(${guess}deg)` }}
                aria-hidden
              />
            </div>
            <button
              type="button"
              onClick={lockIn}
              className="w-full rounded-xl border border-border bg-fg py-2.5 text-sm font-semibold text-bg"
            >
              Lock in
            </button>
          </div>
        ) : null}

        {sessionComplete ? (
          <div className="w-full space-y-5 text-left">
            <p className="font-display text-center text-3xl font-bold tabular-nums text-fg">
              {formatScoreOutOf10(finalAvg)}
              <span className="text-lg font-medium text-muted"> / 10</span>
            </p>
            <p className="text-center text-sm text-muted">
              Session average over {ROUNDS_PER_SESSION} rounds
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
              gameSlug="angle"
              score={finalAvg}
              mode={mode}
              seed={activeSessionSeed}
            />
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetSession}
                className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-fg"
              >
                New session
              </button>
              <Link
                href="/leaderboards/angle"
                className="rounded-xl border border-border px-4 py-2 text-sm font-medium text-fg"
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
