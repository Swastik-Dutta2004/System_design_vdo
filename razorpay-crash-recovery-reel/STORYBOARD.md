---
format: 1080x1920
duration: 43s
message: "Track PaymentOrder state before calling Razorpay and reconcile uncertain crashes instead of blindly retrying."
arc: Crash Hook -> Uncertain State -> Duplicate Orders -> State-Driven Recovery & Reconciliation -> Reliable Flow
audience: Backend developers, system design learners, and fintech recruiters
---

## Scene 1 — The Hook (0.00s – 6.30s)
- src: `compositions/scene-01-hook.html`
- on-screen text: `WHAT IF YOUR PAYMENT SERVER CRASHES?`
- voiceover (0.00–6.13s): "A customer clicks Pay 500. Your backend calls Razorpay—and suddenly, the server crashes."
- beats: Thumb clicks Pay ₹500 (1.14s) -> glowing packet travels Customer -> Backend Server character (2.4s) -> Backend dispatches request to Razorpay (3.4s) -> red lightning & shutdown crash kills Backend Server (4.5–6.1s).

## Scene 2 — The Problem (6.30s – 11.35s)
- src: `compositions/scene-02-problem.html`
- on-screen text: `EXTERNAL SUCCESS ≠ DATABASE CONFIRMATION`
- voiceover (6.46–11.20s): "Your backend is down. Did Razorpay create the order? Did your database save it?"
- beats: Dark crashed Backend + empty DB (6.4s) while Razorpay glows with uncertain `order_Rzp71A?` -> 3 uncertainty prompts animate in sync (8.1s, 9.9s, 10.5s).

## Scene 3 — The Duplicate Order Problem (11.35s – 18.60s)
- src: `compositions/scene-03-duplicate.html`
- on-screen text: `ONE PAYMENT ATTEMPT. TWO ORDERS?`
- voiceover (11.45–18.40s): "When it restarts and blindly retries, Razorpay spins up a second order—duplicate orders from one attempt."
- beats: Backend reboots & blindly fires retry packet (11.6–13.9s) -> Razorpay creates `order_Rzp02B` alongside `order_Rzp01A` -> both link back to 1 Customer Payment Attempt (`DUPLICATE ORDERS!`).

## Scene 4 — The Solution (18.60s – 33.00s)
- src: `compositions/scene-04-solution.html`
- on-screen text: `TRACK STATE. RECOVER SAFELY. AVOID DUPLICATE CREATION.`
- voiceover (18.78–32.74s): "Use idempotency and recovery. Update PaymentOrder before calling Razorpay: pending, creating, then calling with your key. If it crashes uncertain, reconcile first—never blindly retry—then save the real order ID."
- beats: `PaymentOrder` steps through `pending_order_<key>` (23.5s) -> `creating_order_<key>` (24.0s) -> `calling_order_<key>` (25.0s) before calling Razorpay -> crash leaves state uncertain (26.8s) -> shield blocks blind retry & Reconciliation fetches existing order (28.3s) -> saves real Razorpay order ID `order_Rzp9xK2m` (31.3s).

## Scene 5 — The Takeaway (33.00s – 43.00s)
- src: `compositions/scene-05-takeaway.html`
- on-screen text: `RELIABLE PAYMENT SYSTEMS ARE BUILT FOR FAILURES, NOT JUST SUCCESS.`
- voiceover (33.18–40.73s): "Customer, Backend, Razorpay, and Database stay synced. Reliable payment systems are built for failures, not just success."
- beats: Complete `Customer -> Backend -> Razorpay -> Database` flow pulses in sync (33.2–36.3s) -> takeaway statement locks in and holds cleanly (36.7–43.0s).
