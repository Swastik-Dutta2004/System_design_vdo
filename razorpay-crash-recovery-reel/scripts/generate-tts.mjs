import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

function loadApiKey() {
  if (process.env.ELEVENLABS_API_KEY) return process.env.ELEVENLABS_API_KEY;
  for (const candidate of [resolve(".env"), resolve("../.env")]) {
    if (!existsSync(candidate)) continue;
    const lines = readFileSync(candidate, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*ELEVENLABS_API_KEY\s*=\s*(.+?)\s*$/);
      if (m) return m[1].replace(/^['"]|['"]$/g, "");
    }
  }
  return null;
}

const apiKey = loadApiKey();
if (!apiKey) {
  console.error("ELEVENLABS_API_KEY is not set in environment or .env.");
  process.exit(1);
}

const NARRATION_TEXT = [
  "A customer clicks Pay 500. Your backend calls Razorpay—and suddenly, the server crashes.",
  "Your backend is down. Did Razorpay create the order? Did your database save it?",
  "When it restarts and blindly retries, Razorpay spins up a second order—duplicate orders from one attempt.",
  "Use idempotency and recovery. Update PaymentOrder before calling Razorpay: pending, creating, then calling with your key. If it crashes uncertain, reconcile first—never blindly retry—then save the real order ID.",
  "Customer, Backend, Razorpay, and Database stay synced. Reliable payment systems are built for failures, not just success.",
].join("\n\n");

// River (SAz9YHcvj6GT2YYXdXww) or Josh/Adam/Antoni — use same natural narrator default or override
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
      stability: 0.50,
      similarity_boost: 0.78,
      style: 0.24,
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

const voiceDir = resolve("assets/voice");
mkdirSync(voiceDir, { recursive: true });

const mp3Path = resolve(voiceDir, "narration.mp3");
const wavPath = resolve(voiceDir, "narration.wav");
writeFileSync(mp3Path, Buffer.from(data.audio_base64, "base64"));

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
