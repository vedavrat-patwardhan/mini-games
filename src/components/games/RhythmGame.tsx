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
import { scoreFromMsError } from "@/lib/scoring";
import {
  buildPlaySessionSeed,
  readUrlSeed,
} from "@/lib/play-session-seed";
import { useChallengeModeFromUrl } from "@/hooks/use-challenge-mode-from-url";

const meta = GAMES.rhythm;

function randomId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function RhythmGame() {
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
  const [targetMs, setTargetMs] = useState(700);
  const [pulse, setPulse] = useState(false);
  const tapTimes = useRef<number[]>([]);

  const beginRound = useCallback((roundIndex: number) => {
    const b = brainRef.current;
    if (!b) return;
    const d = b.difficulty(roundIndex);
    const pulseLen = 160;
    const tm = b.pickRhythmMs(roundIndex);
    const minDemoMs = pulseLen * 2 + tm + 120;
    setMemorizeMs(Math.max(d.memorizeMs, minDemoMs));
    setStrictness(d.strictness);
    setTargetMs(tm);
    tapTimes.current = [];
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
    brainRef.current = new GameSessionBrain("rhythm", s);
    setRoundScores([]);
    setSessionComplete(false);
    setFinalAvg(0);
    setSessionActive(true);
    beginRound(0);
  }, [urlSeed, mode, sessionKey, challengeFallback, beginRound]);

  useEffect(() => {
    if (!sessionActive || sessionComplete) return;
    if (subPhase !== "memorize") return;

    const timers: number[] = [];
    const pulseLen = 160;
    const schedule = (fn: () => void, ms: number) => {
      timers.push(window.setTimeout(fn, ms));
    };

    schedule(() => setPulse(true), 0);
    schedule(() => setPulse(false), pulseLen);
    schedule(() => setPulse(true), pulseLen + targetMs);
    schedule(() => setPulse(false), pulseLen * 2 + targetMs);
    schedule(() => setSubPhase("input"), memorizeMs);

    return () => {
      for (const t of timers) window.clearTimeout(t);
    };
  }, [sessionActive, sessionComplete, subPhase, targetMs, memorizeMs]);

  function onTap() {
    if (subPhase !== "input" || !sessionActive || sessionComplete) return;
    const now = performance.now();
    tapTimes.current.push(now);
    if (tapTimes.current.length < 2) return;
    const [a, b] = tapTimes.current.slice(-2);
    const delta = Math.abs(b - a);
    const s = scoreFromMsError(Math.abs(delta - targetMs), strictness);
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
        Match the beat
      </h1>
      <p className="mt-3 max-w-prose text-muted">{meta.short}</p>
      <p className="mt-2 text-sm text-muted">
        Five rounds — pulses speed up and timing gets less forgiving.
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

      <div className="mt-8 flex min-h-[260px] flex-col items-center justify-center rounded-3xl border border-border bg-card p-6 shadow-sm">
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
            <p className="text-sm text-muted">Watch the pulses</p>
            <div
              className={`h-20 w-20 rounded-full bg-accent transition-opacity duration-100 ${pulse ? "opacity-100" : "opacity-[0.18]"}`}
              aria-hidden
            />
          </div>
        ) : null}

        {sessionActive && !sessionComplete && subPhase === "input" ? (
          <div className="w-full space-y-5 text-center">
            <p className="text-sm text-muted">
              Tap twice — same spacing as the pulses.
            </p>
            <button
              type="button"
              onClick={onTap}
              className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-fg shadow-lg active:scale-[0.98]"
            >
              TAP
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
              Session average · target intervals varied each round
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
              gameSlug="rhythm"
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
                href="/leaderboards/rhythm"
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
