import type { GameSlug } from "@/lib/games";
import { createRng, type Rng } from "@/lib/rng";
import { WORD_BANK } from "@/lib/word-bank";

export const ROUNDS_PER_SESSION = 5;

export type DifficultyProfile = {
  memorizeMs: number;
  strictness: number;
};

export type GridSpec = { size: 3 | 4; pick: number; targets: number[] };

function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.int(0, i);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

function angleDist(a: number, b: number): number {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
}

function angleFingerprint(a: number) {
  return Math.floor((((a % 360) + 360) % 360) / 15);
}

/**
 * Progressive difficulty + strong de-duplication within a session.
 */
export class GameSessionBrain {
  private readonly game: GameSlug;
  private readonly sessionSeed: string;
  private readonly angles: number[] = [];
  private readonly words: string[] = [];
  private readonly counts: number[] = [];
  private readonly rhythms: number[] = [];
  private readonly gridKeys: string[] = [];

  constructor(game: GameSlug, sessionSeed: string) {
    this.game = game;
    this.sessionSeed = sessionSeed;
  }

  rng(round: number): Rng {
    return createRng(`${this.sessionSeed}|${this.game}|r${round}`);
  }

  difficulty(round: number): DifficultyProfile {
    const p = round / Math.max(ROUNDS_PER_SESSION - 1, 1);
    const fallbackStrict = 1 + 0.72 * p;
    switch (this.game) {
      case "angle":
        return {
          memorizeMs: Math.round(4600 - 3000 * p),
          strictness: 1 + 0.92 * p,
        };
      case "rhythm":
        return {
          memorizeMs: Math.round(4400 - 2800 * p),
          strictness: 1 + 0.88 * p,
        };
      case "count":
        return {
          memorizeMs: Math.round(720 - 420 * p),
          strictness: 1 + 0.85 * p,
        };
      case "grid":
        return {
          memorizeMs: Math.round(4400 - 3200 * p),
          strictness: 1 + 0.62 * p,
        };
      case "word":
        return {
          memorizeMs: Math.round(980 - 620 * p),
          strictness: 1 + 0.9 * p,
        };
      default:
        return { memorizeMs: 3200, strictness: fallbackStrict };
    }
  }

  pickAngle(round: number): number {
    const rng = this.rng(round);
    const minSep = 38 + round * 4;
    for (let attempt = 0; attempt < 96; attempt++) {
      const a = rng.int(0, 359);
      const fp = angleFingerprint(a);
      const tooClose = this.angles.some((prev) => angleDist(a, prev) < minSep);
      if (tooClose) continue;
      const recentFp = this.angles.slice(-3).map(angleFingerprint);
      if (recentFp.includes(fp)) continue;
      this.angles.push(a);
      return a;
    }
    let best = rng.int(0, 359);
    let bestScore = -1;
    for (let t = 0; t < 24; t++) {
      const c = rng.int(0, 359);
      const score = this.angles.reduce(
        (acc, p) => acc + angleDist(c, p),
        0,
      );
      if (score > bestScore) {
        bestScore = score;
        best = c;
      }
    }
    this.angles.push(best);
    return best;
  }

  pickCount(round: number): number {
    const rng = this.rng(round);
    const minC = 6 + Math.min(2, Math.floor(round / 2));
    const maxC = 12 + Math.min(3, round);
    for (let attempt = 0; attempt < 120; attempt++) {
      const n = rng.int(minC, maxC);
      if (this.counts.includes(n)) continue;
      if (
        this.counts.length > 0 &&
        Math.abs(n - this.counts[this.counts.length - 1]!) === 1 &&
        attempt < 40
      ) {
        continue;
      }
      this.counts.push(n);
      return n;
    }
    for (let n = minC; n <= maxC; n++) {
      if (!this.counts.includes(n)) {
        this.counts.push(n);
        return n;
      }
    }
    const n = rng.int(minC, maxC);
    this.counts.push(n);
    return n;
  }

  pickRhythmMs(round: number): number {
    const rng = this.rng(round);
    const spread = round * 48;
    const lo = Math.max(320, 440 - spread / 5);
    const hi = Math.min(1320, 1020 + spread / 2);
    const loR = Math.round(lo);
    const hiR = Math.round(hi);
    const minGap = 110 + round * 12;
    for (let attempt = 0; attempt < 90; attempt++) {
      const ms = rng.int(loR, hiR);
      const clash = this.rhythms.some((p) => Math.abs(p - ms) < minGap);
      if (clash) continue;
      this.rhythms.push(ms);
      return ms;
    }
    const ms = rng.int(loR, hiR);
    this.rhythms.push(ms);
    return ms;
  }

  pickWord(round: number): string {
    const rng = this.rng(round);
    const minLen = 4 + Math.min(2, Math.floor(round / 2));
    const maxLen = 5 + Math.min(2, Math.ceil(round / 2));
    const pool = WORD_BANK.filter(
      (w) => w.length >= minLen && w.length <= maxLen,
    );
    const source = pool.length > 0 ? pool : [...WORD_BANK];
    const bag = shuffle(source, rng);
    for (const w of bag) {
      if (!this.words.includes(w)) {
        this.words.push(w);
        return w;
      }
    }
    const extras = shuffle([...WORD_BANK], rng);
    for (const w of extras) {
      if (!this.words.includes(w)) {
        this.words.push(w);
        return w;
      }
    }
    const w = bag[0] ?? WORD_BANK[0]!;
    this.words.push(w);
    return w;
  }

  pickGrid(round: number): GridSpec {
    const rng = this.rng(round);
    const size: 3 | 4 = round >= 3 ? 4 : 3;
    const cells = size * size;
    const pick = size === 4 ? 5 : 4;
    for (let attempt = 0; attempt < 140; attempt++) {
      const targets: number[] = [];
      while (targets.length < pick) {
        const x = rng.int(0, cells - 1);
        if (!targets.includes(x)) targets.push(x);
      }
      targets.sort((a, b) => a - b);
      const key = `${size}:${targets.join(",")}`;
      if (this.gridKeys.includes(key)) continue;
      const similar = this.gridKeys.some((prev) => {
        const colon = prev.indexOf(":");
        if (colon < 0) return false;
        const prevCells = prev
          .slice(colon + 1)
          .split(",")
          .map((x) => Number(x));
        if (prevCells.length !== targets.length) return false;
        let overlap = 0;
        for (const t of targets) {
          if (prevCells.includes(t)) overlap++;
        }
        return overlap >= pick - 1;
      });
      if (similar && attempt < 80) continue;
      this.gridKeys.push(key);
      return { size, pick, targets };
    }
    const targets: number[] = [];
    while (targets.length < pick) {
      const x = rng.int(0, cells - 1);
      if (!targets.includes(x)) targets.push(x);
    }
    targets.sort((a, b) => a - b);
    const key = `${size}:${targets.join(",")}`;
    this.gridKeys.push(key);
    return { size, pick, targets };
  }
}

export function averageSessionScore(roundScores: number[]): number {
  if (roundScores.length === 0) return 0;
  const s = roundScores.reduce((a, b) => a + b, 0) / roundScores.length;
  return Math.round(s * 100) / 100;
}
