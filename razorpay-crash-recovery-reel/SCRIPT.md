# Narration Script — Server Crash During Payment Processing

```text
A customer clicks Pay 500. Your backend calls Razorpay—and suddenly, the server crashes.

Your backend is down. Did Razorpay create the order? Did your database save it?

When it restarts and blindly retries, Razorpay spins up a second order—duplicate orders from one attempt.

Use idempotency and recovery. Update PaymentOrder before calling Razorpay: pending, creating, then calling with your key. If it crashes uncertain, reconcile first—never blindly retry—then save the real order ID.

Customer, Backend, Razorpay, and Database stay synced. Reliable payment systems are built for failures, not just success.
```

## Notes
- Generated via ElevenLabs `/v1/text-to-speech/:voiceId/with-timestamps` (`eleven_multilingual_v2`).
- Word-level timestamps in `assets/voice/words.json` drive scene cut boundaries, visual beat cues, and synchronized captions in `compositions/captions.html`.
