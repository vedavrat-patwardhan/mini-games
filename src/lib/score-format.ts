/** Display score out of 10 (up to 2 decimal places, trims trailing zeros). */
export function formatScoreOutOf10(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(rounded);
}

/** Clamp to [0, 10] and round to 2 decimal places for storage/display consistency. */
export function normalizeScoreOutOf10(value: number): number {
  const c = Math.max(0, Math.min(10, value));
  return Math.round(c * 100) / 100;
}
