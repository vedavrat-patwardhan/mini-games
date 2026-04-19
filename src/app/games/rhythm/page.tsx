import { Suspense } from "react";
import { RhythmGame } from "@/components/games/RhythmGame";

export default function RhythmPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-zinc-500">
          Loading…
        </div>
      }
    >
      <RhythmGame />
    </Suspense>
  );
}
