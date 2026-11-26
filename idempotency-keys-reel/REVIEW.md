# Review — Idempotency Keys Reel

## Creative Calls & Storylines Not Built
- **Built:** Option A (*The Guardian of the Ledger*) from `STORYLINES.md` — a continuous 2.5D architectural diorama starring character rig **Aarav** (terracotta hoodie, consistent across Scene 1 and Scene 5), animated smartphone checkout, twin crimson request arrows, the physicalized `POST /payments` + `Idempotency-Key: txn_abc123` card, the Payment Server & Idempotency Ledger lookup/cache hit flow, and the final architecture zoom-out.
- **Not built:** Option B (*Twin Messengers at the Bank Gate* parchment fable) and Option C (*The Split-Reality Timeline*), kept in `STORYLINES.md` for reference.
- **Narration & Timing:** Synthesized verbatim via ElevenLabs (`SAz9YHcvj6GT2YYXdXww`, `eleven_multilingual_v2`, `32.183s`, 86 words) with native character/word alignment (`assets/voice/words.json`). Scene cuts (`0–8.8–12.0–18.1–28.5–36.0s`) and all 26 subtitle groups are locked directly to the spoken timestamps.

## What Was Measured vs. Looked At
- **Measured (`hyperframes check --json`):** 0 lint errors/warnings, 0 runtime errors, 0 layout errors/warnings across 9 time samples, 38/38 WCAG contrast checks passed, 0 craft warnings across 288 samples (0.125s step), and 0 audio errors.
- **Looked at (`snapshot --review` + targeted verification snapshots):** Inspected `review-beats.jpg`, `review-phone.jpg`, `review-seam-01..04.jpg`, and `snapshots/fixed/contact-sheet.jpg`. Caught and fixed:
  1. `scene-01`: `PAY ₹500` font fallback collision (`Archivo Black` -> `Inter` 900 with thin space).
  2. `scene-02 -> scene-03` seam (`12.0s`): eliminated dark whip gap by starting Scene 3 key/title immediately on entry.
  3. `scene-03` (`18.0s`): kept the departing `txn_abc123` packet above the `y=1110` caption band so captions stay unobstructed.
  4. `scene-05` (`32.25s`): separated `REQ #1 / RETRY #2 / RETRY #3` pills into a dedicated middle lane (`x=378..480`) so they never overlap Aarav's phone or the Server+Ledger card, and shifted Bank Settlement inside `x<=772` for TikTok's right action rail.
- **Not heard directly:** Audio mix, levels, and SFX hit alignment were verified via `ffprobe` / `loudnorm` / `hyperframes audio --json` measurements rather than listened to on speakers.

## Warnings Kept on Purpose
- Small decorative UI chrome inside the miniature phone and server boxes (`QUICKCART PAY`, `TOTAL PAYABLE`, `Order` micro-labels) carry `data-layout-ignore` so the 28px reading floor applies only to primary narrative labels, headlines, and captions.

## Weakest Shot & Future Polish
- Scene 2 (`8.8–12.0s`) moves fast (`3.2s`) to stay locked to `"Without protection, you might get charged twice."`; with a slightly longer pause in narration there, the `-₹500 -> -₹1,000` warning meter could breathe for another half second.
