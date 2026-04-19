import { Suspense } from "react";
import { AngleGame } from "@/components/games/AngleGame";

export default function AnglePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-zinc-500">
          Loading…
        </div>
      }
    >
      <AngleGame />
    </Suspense>
  );
}
