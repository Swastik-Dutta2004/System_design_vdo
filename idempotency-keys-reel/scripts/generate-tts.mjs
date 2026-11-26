import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) {
  console.error("ELEVENLABS_API_KEY is not set in environment.");
  process.exit(1);
}

// Exact narration mandated by user prompt
const NARRATION_TEXT = [
  "What happens when you click Pay twice?",
  "Imagine paying 500 rupees online. You click Pay, but the request times out. You click again. Without protection, you might get charged twice.",
  "This is where idempotency keys come in.",
  "The client sends a unique key with the payment request. The server stores that key and the result.",
  "If the same request arrives again with the same idempotency key, the server returns the previous result instead of processing the payment again.",
  "This makes retries safe and prevents duplicate transactions.",
].join("\n\n");

// River (SAz9YHcvj6GT2YYXdXww) - natural, clear, engaging narrator documented in media-use tts.md
// Allow optional override via ELEVENLABS_VOICE_ID env var
const voiceId = process.env.ELEVENLABS_VOICE_ID || "SAz9YHcvj6GT2YYXdXww";
const modelId = "eleven_multilingual_v2";

const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps`;

console.log(`Calling ElevenLabs TTS (voice=${voiceId}, model=${modelId})...`);
const res = await fetch(url, {
  method: "POST",
  headers: {
    "xi-api-key": apiKey,
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  body: JSON.stringify({
    text: NARRATION_TEXT,
    model_id: modelId,
    voice_settings: {
      stability: 0.48,
      similarity_boost: 0.78,
      style: 0.22,
      use_speaker_boost: true,
    },
  }),
});

if (!res.ok) {
  const errBody = await res.text();
  console.error(`ElevenLabs API error HTTP ${res.status}: ${errBody.slice(0, 400)}`);
  process.exit(1);
}

const data = await res.json();
if (!data.audio_base64 || !data.alignment) {
  console.error("Unexpected ElevenLabs response: missing audio_base64 or alignment");
  process.exit(1);
}

const voiceDir = resolve("idempotency-keys-reel/assets/voice");
mkdirSync(voiceDir, { recursive: true });

const mp3Path = resolve(voiceDir, "narration.mp3");
const wavPath = resolve(voiceDir, "narration.wav");
writeFileSync(mp3Path, Buffer.from(data.audio_base64, "base64"));

// Convert alignment characters to word timestamps
const { characters, character_start_times_seconds: starts, character_end_times_seconds: ends } = data.alignment;
const words = [];
let cur = "";
let wStart = null;
let wEnd = null;

for (let i = 0; i < characters.length; i++) {
  const ch = characters[i];
  if (/\s/.test(ch)) {
    if (cur.length > 0) {
      words.push({
        id: `w${words.length}`,
        text: cur,
        start: Number(wStart.toFixed(3)),
        end: Number(wEnd.toFixed(3)),
      });
      cur = "";
      wStart = null;
      wEnd = null;
    }
  } else {
    if (cur.length === 0) wStart = starts[i];
    cur += ch;
    wEnd = ends[i];
  }
}
if (cur.length > 0) {
  words.push({
    id: `w${words.length}`,
    text: cur,
    start: Number(wStart.toFixed(3)),
    end: Number(wEnd.toFixed(3)),
  });
}

// Convert MP3 -> 44.1kHz mono WAV and normalize to -16 LUFS cleanly using ffmpeg
const ff = spawnSync(
  "ffmpeg",
  [
    "-y",
    "-i",
    mp3Path,
    "-ar",
    "44100",
    "-ac",
    "1",
    "-af",
    "loudnorm=I=-16:TP=-1.5:LRA=9",
    wavPath,
  ],
  { encoding: "utf8" },
);

if (ff.status !== 0) {
  console.error("ffmpeg conversion failed:", ff.stderr);
  process.exit(1);
}

const probe = spawnSync(
  "ffprobe",
  ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", wavPath],
  { encoding: "utf8" },
);

const duration = Number(parseFloat(probe.stdout.trim()).toFixed(3));
const meta = {
  provider: "elevenlabs",
  voiceId,
  modelId,
  duration_s: duration,
  word_count: words.length,
  words,
};

writeFileSync(resolve(voiceDir, "words.json"), JSON.stringify(meta, null, 2));
console.log(`Success! Generated ${wavPath} (${duration}s, ${words.length} words).`);
for (const w of words) {
  console.log(`${w.start.toFixed(2)}-${w.end.toFixed(2)}: ${w.text}`);
}
