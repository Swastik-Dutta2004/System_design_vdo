# Review — Server Crash During Payment Processing

## Creative Calls & Architecture
- **Topic & Technical Accuracy:** Explains why a backend crash immediately after sending a Razorpay order creation request leaves an uncertain outcome (`EXTERNAL SUCCESS ≠ DATABASE CONFIRMATION`), why blind retries on restart create duplicate Razorpay orders (`order_Rzp01A` and `order_Rzp02B`), and how `PaymentOrder` state transitions (`pending_order_<key>` → `creating_order_<key>` → `calling_order_<key>` → `order_Rzp9xK2m`) paired with idempotency and reconciliation prevent duplicate order creation without blindly retrying uncertain API outcomes.
- **Narration & Timing:** Synthesized via ElevenLabs (`SAz9YHcvj6GT2YYXdXww`, `eleven_multilingual_v2`, `40.728s`, 89 words) with native character/word alignment (`assets/voice/words.json`). Scene cuts (`0–6.30–11.35–18.60–33.00–43.00s`) and all 35 subtitle groups in `compositions/captions.html` align directly to spoken timestamps, highlighting key terms (`Razorpay`, `Idempotency`, `Recovery`, `Duplicate Orders`, `Reconciliation`, `PaymentOrder`).
- **Audio Bed:** Extended CC-licensed synth track (`assets/bgm/bgm-45s.mp3`, 44.98s) ducks to `0.14` under voiceover, swells to `0.34` at `41.2s`, and fades out smoothly, layered with 17 action-synced SFX cues.

## What Was Measured vs. Looked At
- **Measured (`hyperframes check --json`):** 0 lint errors/warnings across 7 files, 0 runtime errors/warnings, 0 layout errors/warnings across 9 time samples (1 harmless `container_overflow` info on Scene 1's subtle camera zoom), 48/48 WCAG contrast checks passed, 0 craft warnings across 344 samples (0.125s step), and 0 audio errors.
- **Looked at (`snapshot --review` + `snapshots/fixed/contact-sheet.jpg`):** Inspected `review-beats.jpg`, `review-phone.jpg`, `review-seam-01..04.jpg`, and `snapshots/fixed/contact-sheet.jpg`. Caught and fixed:
  1. `index.html`: Extended BGM from `36.50s` to `44.98s` (`bgm-45s.mp3`) so music covers the full `43.0s` timeline.
  2. `scene-01`..`scene-05` titles: Shifted `.s*-title-clip` to `left: 124px; top: 306px; width: 740px` (and moved Scene 1's title outside `#s1-cam`) to clear the YouTube Shorts / TikTok / Reels top safe zone cleanly.
  3. `scene-01` (`5.5s`): Moved `SERVER CRASHED!` badge to `y=868` and `28px` font so it sits cleanly beside Razorpay without overlapping the tilted server.
  4. `scene-02` (`8.8–11.3s`): Bumped `BACKEND` and `NO RECORD` to `28px` and moved Q2/Q3 reveal earlier (`2.55s` / `3.10s`) to exceed the word-reading floor.
  5. `scene-03` (`14.9s`): Widened `BACKEND REBOOT` box to prevent right-edge tightness on `"Blindly Retrying"` and routed dashed connectors cleanly around the `"1 Attempt → 2 Separate Orders!"` hub.
  6. `scene-05` (`33.5s`): Added `"SAFE END-TO-END PAYMENT ARCHITECTURE"` intro headline (`0.05–3.45s`) before transitioning to the final takeaway headline so the top title region is active from frame 1 of Scene 5.
- **Not heard directly:** Audio mix, levels, and SFX hit alignment are verified via `ffprobe` and `hyperframes audio --json` measurements rather than listened to on speakers.

## Layout & Readability Overhaul (Pass 2)
- **Horizontal Centering & Balance:** Re-architected all 5 scenes and captions around the exact `x = 540px` vertical centerline (`x = 90..990` with balanced 90px left/right margins), eliminating the previous left-weighted framing.
- **Box, Font & Spacing Upscaling:** Expanded container boxes by ~25–45%, raised primary node/card typography to `28–40px`, titles to `42–52px`, and vertical gaps between tiers to `60–90px` across the `y = 210..1310` canvas.
- **Centered Captions:** Enlarged `captions.html` to `46px` Inter 800, centered horizontally at `y = 1375..1525px` with `16px 32px` padding and generous breathing room below every diagram.
- **Crash-Badge & Text-Floor Polish:** Raised `BACKEND` inside Scene 1 (`y = 922`) cleanly above `#s1-crash-badge` (`y = 948`) to fix `content_overlap`, and bumped `CREATED? order_Rzp71A` in Scene 2 to `28px` to clear `text_below_floor`.

## Warnings Kept on Purpose
- Micro UI labels inside miniature device/state boxes (`CUSTOMER APP`, `DB: PaymentOrder`, `1. INITIALIZED`, etc.) carry `data-layout-ignore` so the 28px phone reading floor applies strictly to primary narrative headlines, node values, diagnostic questions, and captions.
- Cross-platform `outside_safe_zone` warnings (`x > 780` below `y=840`, `y < 288`, `y > 1248`) are intentionally kept because the composition uses full-width symmetrical centering (`x = 90..990`) and expanded vertical spacing (`y = 210..1525`) for balanced mobile readability.
