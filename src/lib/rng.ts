function hashSeed(s: string): number {
  let h = 1779033703;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return h >>> 0;
}

function mulberry32(seed: number) {
  return function next() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Rng = {
  int: (min: number, max: number) => number;
  float: () => number;
};

/** Deterministic when `seed` is set; otherwise mixes time + Math.random. */
export function createRng(seed?: string | null): Rng {
  const base =
    seed != null && seed !== ""
      ? hashSeed(seed)
      : (Date.now() ^ (Math.random() * 1e9) | 0) >>> 0;
  const rnd = mulberry32(base);
  return {
    int(min: number, max: number) {
      return Math.floor(rnd() * (max - min + 1)) + min;
    },
    float: rnd,
  };
}

export function dailySeedUtc(): string {
  return `daily-${new Date().toISOString().slice(0, 10)}`;
}
