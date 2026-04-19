import { Suspense } from "react";
import { GridGame } from "@/components/games/GridGame";

export default function GridPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-zinc-500">
          Loading…
        </div>
      }
    >
      <GridGame />
    </Suspense>
  );
}
