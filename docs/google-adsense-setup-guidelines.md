# Google AdSense — setup and policy checklist

Use this list when preparing the site for AdSense and keeping it compliant. It is guidance only, not legal advice; follow [Google’s official AdSense policies](https://support.google.com/adsense/answer/48182) and [Program policies](https://support.google.com/adsense/answer/48182).

## Before you apply

1. **Domain and HTTPS** — Site is live on a domain you control, served over HTTPS.
2. **Original content** — Enough unique, useful content (game descriptions, how-to, scoring, etc.), not only empty shells or copied text.
3. **Required pages** — Easy-to-find **Privacy Policy** (cookies, ads/third parties, data you collect). Add a real **contact** method (email or form) where policy expects it.
4. **Navigation** — Clear menus; policy and key pages are reachable in one or two clicks.
5. **User experience** — Ads must not mimic game controls, cover essential UI, or encourage accidental clicks. Keep ad slots away from interactive gameplay areas.
6. **`ads.txt`** — After AdSense gives you a publisher line, publish it at `https://your-domain/ads.txt` (root of the site).
7. **Traffic and behavior** — No paid click schemes, no clicking your own ads, no asking others to click ads.

## Technical integration (this project)

1. Set **`NEXT_PUBLIC_ADSENSE_CLIENT`** to your publisher ID (e.g. `ca-pub-xxxxxxxx`) when Google provides it.
2. Pass real **ad unit slot** IDs into the `AdSlot` component where you want display ads (after units are created in AdSense).
3. Load the AdSense script only as documented; avoid stacking excessive ad units on one view.
4. If you use **personalized ads** in the EU/UK/EEA, implement a **consent** flow (e.g. CMP) as required by regulations and Google’s EU user consent policy.

## After approval

1. Monitor the AdSense dashboard and **policy emails**; fix issues quickly.
2. Keep content and navigation maintained; “thin” or broken sites risk limits or suspension.
3. Do not alter ad code in ways that violate policy (e.g. hiding labels, forcing clicks).

## Quick links

- [AdSense sign-up / home](https://www.google.com/adsense/start/)
- [Help: Get started with AdSense](https://support.google.com/adsense/topic/1319753)
- [AdSense policies](https://support.google.com/adsense/topic/1250102)
