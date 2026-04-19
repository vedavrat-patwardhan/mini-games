"use client";

import { useLayoutEffect } from "react";
import type { GameMode } from "@/lib/games";

/** When the URL carries `?seed=`, treat the run as a shared challenge in the UI. */
export function useChallengeModeFromUrl(
  urlSeed: string | null,
  setMode: (m: GameMode) => void,
) {
  useLayoutEffect(() => {
    if (urlSeed) setMode("challenge");
  }, [urlSeed, setMode]);
}
