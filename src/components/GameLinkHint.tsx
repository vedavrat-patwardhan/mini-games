"use client";

/** Shown when `?seed=` is present so users know the link controls the puzzle set. */
export function GameLinkHint({ active }: { active: boolean }) {
  if (!active) return null;
  return (
    <p className="rounded-xl bg-card px-3 py-2 text-xs leading-relaxed text-muted ring-1 ring-border">
      This page URL includes a <strong className="text-fg">challenge seed</strong>.
      Everyone with the same link gets the same five rounds. Daily / Practice are
      disabled until you remove{" "}
      <code className="text-fg">?seed=</code> from the address bar.
    </p>
  );
}
