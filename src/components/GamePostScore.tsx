"use client";

import { useCallback, useState } from "react";
import type { GameMode, GameSlug } from "@/lib/games";
import { buildChallengeGameUrl } from "@/lib/play-session-seed";

type Props = {
  gameSlug: GameSlug;
  score: number;
  mode: GameMode;
  seed: string | null;
};

export function GamePostScore({ gameSlug, score, mode, seed }: Props) {
  const [name, setName] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">(
    "idle",
  );
  const [message, setMessage] = useState<string | null>(null);

  const shareUrl = useCallback(() => {
    if (typeof window === "undefined" || seed == null || seed === "") return "";
    return buildChallengeGameUrl(window.location.origin, gameSlug, seed);
  }, [gameSlug, seed]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    setMessage(null);
    try {
      const res = await fetch("/api/scores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameSlug,
          score,
          playerName: name,
          mode,
          seed,
        }),
      });
      if (!res.ok) {
        await res.json().catch(() => null);
        setStatus("err");
        setMessage("Could not save score. Is the database configured?");
        return;
      }
      setStatus("ok");
      setMessage("Saved to leaderboard.");
    } catch {
      setStatus("err");
      setMessage("Network error.");
    }
  }

  async function copyShare() {
    const url = shareUrl();
    if (!url) {
      setMessage("No seed yet — finish a session first.");
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage("Challenge link copied.");
    } catch {
      setMessage("Copy failed — select the URL manually.");
    }
  }

  return (
    <div className="mt-6 space-y-4 rounded-2xl border border-border bg-card/80 p-4">
      <p className="text-sm font-medium text-fg">
        Add your name to the leaderboard
      </p>
      <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
        <label className="sr-only" htmlFor="player-name">
          Display name
        </label>
        <input
          id="player-name"
          className="min-w-0 flex-1 rounded-xl border border-border bg-bg px-3 py-2 text-fg shadow-inner"
          placeholder="Your name"
          maxLength={24}
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="nickname"
        />
        <button
          type="submit"
          disabled={status === "sending" || !name.trim()}
          className="rounded-xl bg-accent px-4 py-2 text-sm font-semibold text-accent-fg disabled:opacity-50"
        >
          {status === "sending" ? "Saving…" : "Submit score"}
        </button>
      </form>
      <button
        type="button"
        disabled={!seed}
        onClick={() => void copyShare()}
        className="text-sm font-medium text-accent hover:underline disabled:cursor-not-allowed disabled:opacity-45"
      >
        Copy challenge link
      </button>
      {message ? <p className="text-sm text-muted">{message}</p> : null}
    </div>
  );
}
