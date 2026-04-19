import { Suspense } from "react";
import { CountGame } from "@/components/games/CountGame";

export default function CountPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-zinc-500">
          Loading…
        </div>
      }
    >
      <CountGame />
    </Suspense>
  );
}
