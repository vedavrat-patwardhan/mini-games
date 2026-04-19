import { Suspense } from "react";
import { WordGame } from "@/components/games/WordGame";

export default function WordPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-zinc-500">
          Loading…
        </div>
      }
    >
      <WordGame />
    </Suspense>
  );
}
