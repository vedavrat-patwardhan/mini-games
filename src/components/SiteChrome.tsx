import Link from "next/link";
import { AdSlot } from "@/components/AdSlot";
import { ThemeToggle } from "@/components/theme-toggle";

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link
          href="/"
          className="font-display text-lg font-semibold tracking-tight text-fg"
        >
          Mini games
        </Link>
        <div className="flex flex-wrap items-center gap-3">
          <nav className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
            <Link href="/" className="hover:text-fg">
              Home
            </Link>
            <Link href="/scoring" className="hover:text-fg">
              Scoring
            </Link>
            <Link href="/privacy" className="hover:text-fg">
              Privacy
            </Link>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function BottomAdRail() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-6">
      <AdSlot className="min-h-[90px] w-full" />
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-card/50 px-4 py-4" />
  );
}

export function TopAdRail() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 pt-4">
      <AdSlot className="min-h-[90px] w-full" />
    </div>
  );
}
