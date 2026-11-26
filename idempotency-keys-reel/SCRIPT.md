# Locked Narration Script (ElevenLabs TTS)

Use this exact narration text verbatim:

```text
What happens when you click Pay twice?

Imagine paying 500 rupees online. You click Pay, but the request times out. You click again. Without protection, you might get charged twice.

This is where idempotency keys come in.

The client sends a unique key with the payment request. The server stores that key and the result.

If the same request arrives again with the same idempotency key, the server returns the previous result instead of processing the payment again.

This makes retries safe and prevents duplicate transactions.
```

## Notes for ElevenLabs Synthesis
- Model: `eleven_multilingual_v2` (or `eleven_turbo_v2_5` / `eleven_flash_v2_5` if preferred, default `eleven_multilingual_v2` per `tts.md`)
- Note on currency pronunciation: "500 rupees" is already written cleanly as spoken English words in the prompt's narration text.
- After synthesis, run word-level timing extraction (`hyperframes transcribe` or ElevenLabs `/with-timestamps` API!) so every scene cut, on-screen visual cue, and synchronized subtitle group aligns to the exact millisecond of the generated voiceover.
