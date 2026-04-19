"use client";

import Script from "next/script";

type Props = {
  slot?: string;
  className?: string;
};

/**
 * Non-intrusive ad region. Set NEXT_PUBLIC_ADSENSE_CLIENT after AdSense approval.
 */
export function AdSlot({ slot, className = "" }: Props) {
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  if (!client || !slot) {
    return (
      <aside
        className={`flex min-h-[90px] items-center justify-center rounded-2xl border border-dashed border-border bg-card/60 text-center text-xs text-muted ${className}`}
        aria-label="Advertisement placeholder"
      >
        Ad space — add NEXT_PUBLIC_ADSENSE_CLIENT and slot when ready.
      </aside>
    );
  }

  return (
    <>
      <Script
        async
        src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
        crossOrigin="anonymous"
        strategy="afterInteractive"
      />
      <ins
        className={`adsbygoogle block ${className}`}
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </>
  );
}
