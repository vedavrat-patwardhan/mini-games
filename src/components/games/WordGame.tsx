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
import { scoreFromWordGuess } from "@/lib/scoring";
import {
  buildPlaySessionSeed,
  readUrlSeed,
} from "@/lib/play-session-seed";
import { useChallengeModeFromUrl } from "@/hooks/use-challenge-mode-from-url";

const meta = GAMES.word;

function randomId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function WordGame() {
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
  const [memorizeMs, setMemorizeMs] = useState(1200);
  const [strictness, setStrictness] = useState(1);
  const [target, setTarget] = useState("");
  const [bank, setBank] = useState<string[]>([]);
  const [built, setBuilt] = useState<string[]>([]);

  const beginRound = useCallback((roundIndex: number) => {
    const b = brainRef.current;
    if (!b) return;
    const d = b.difficulty(roundIndex);
    setMemorizeMs(d.memorizeMs);
    setStrictness(d.strictness);
    const w = b.pickWord(roundIndex);
    setTarget(w);
    const rng = b.rng(roundIndex);
    const letters = w.split("");
    const decoys = "aeioubdfgjlmnprstv".split("");
    const extra: string[] = [];
    let guard = 0;
    while (extra.length < 4 && guard++ < 80) {
      const c = decoys[rng.int(0, decoys.length - 1)]!;
      if (!letters.includes(c) && !extra.includes(c)) extra.push(c);
    }
    const pool = [...letters, ...extra];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = rng.int(0, i);
      [pool[i], pool[j]] = [pool[j]!, pool[i]!];
    }
    setBank(pool);
    setBuilt([]);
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
    brainRef.current = new GameSessionBrain("word", s);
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

  function pickLetter(letter: string, index: number) {
    if (subPhase !== "input" || !sessionActive || sessionComplete) return;
    setBank((b) => b.filter((_, i) => i !== index));
    setBuilt((x) => [...x, letter]);
  }

  function undo() {
    if (subPhase !== "input" || built.length === 0) return;
    const last = built[built.length - 1]!;
    setBuilt((x) => x.slice(0, -1));
    setBank((b) => [...b, last]);
  }

  function finish() {
    const guess = built.join("");
    const s = scoreFromWordGuess(target, guess, strictness);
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
        Word flash
      </h1>
      <p className="mt-3 max-w-prose text-muted">{meta.short}</p>
      <p className="mt-2 text-sm text-muted">
        Five rounds — longer words, shorter flashes, tougher letter grades.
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
          <p className="font-display text-4xl font-bold tracking-[0.2em] text-fg">
            {target.toUpperCase()}
          </p>
        ) : null}

        {sessionActive && !sessionComplete && subPhase === "input" ? (
          <div className="w-full space-y-6">
            <div className="min-h-[2.5rem] text-center font-display text-2xl font-semibold tracking-[0.25em] text-fg">
              {built.join("").toUpperCase() || "—"}
            </div>
            <div className="flex flex-wrap justify-center gap-2">
              {bank.map((L, i) => (
                <button
                  key={`${L}-${i}`}
                  type="button"
                  onClick={() => pickLetter(L, i)}
                  className="flex h-11 min-w-[2.75rem] items-center justify-center rounded-xl bg-bg text-sm font-bold uppercase ring-1 ring-border"
                >
                  {L}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={undo}
                className="flex-1 rounded-xl border border-border py-2.5 text-sm font-medium"
              >
                Undo
              </button>
              <button
                type="button"
                onClick={finish}
                disabled={built.length !== target.length}
                className="flex-1 rounded-xl bg-fg py-2.5 text-sm font-semibold text-bg disabled:opacity-45"
              >
                Lock in
              </button>
            </div>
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
              gameSlug="word"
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
                href="/leaderboards/word"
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
