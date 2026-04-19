"use client";

import { useTheme } from "next-themes";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export function ThemeToggle() {
  const { setTheme, resolvedTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot,
  );

  if (!mounted) {
    return (
      <span
        className="inline-flex h-9 w-[5.5rem] rounded-full bg-muted/50"
        aria-hidden
      />
    );
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-xs font-medium text-fg shadow-sm transition hover:border-accent/40 hover:bg-muted/40"
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
    >
      <span className="tabular-nums">{isDark ? "Dark" : "Light"}</span>
      <span className="text-muted" aria-hidden>
        /
      </span>
      <span className="text-muted">{isDark ? "Light" : "Dark"}</span>
    </button>
  );
}
