import { writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";

const ALLOWED_LICENSES = new Set(["cc0", "by"]);
const PLAYABLE = new Set(["mp3", "wav", "ogg", "flac"]);
const HEADERS = {
  Accept: "application/json",
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
};

async function searchOpenverse(query, { minMs = 150, maxMs = 15000, source = null } = {}) {
  const url = new URL("https://api.openverse.org/v1/audio/");
  url.searchParams.set("q", query);
  url.searchParams.set("license", "cc0,by");
  url.searchParams.set("page_size", "20");
  if (source) url.searchParams.set("source", source);
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`Openverse HTTP ${res.status} for "${query}"`);
  const data = await res.json();
  const candidates = (data.results || []).filter(
    (r) =>
      ALLOWED_LICENSES.has(r.license) &&
      PLAYABLE.has(r.filetype) &&
      typeof r.url === "string" &&
      r.url.startsWith("https://") &&
      Number.isFinite(r.duration) &&
      r.duration >= minMs &&
      r.duration <= maxMs,
  );
  candidates.sort((a, b) => {
    const licA = a.license === "cc0" ? 0 : 1;
    const licB = b.license === "cc0" ? 0 : 1;
    if (licA !== licB) return licA - licB;
    const fmtA = a.filetype === "mp3" || a.filetype === "wav" ? 0 : 1;
    const fmtB = b.filetype === "mp3" || b.filetype === "wav" ? 0 : 1;
    return fmtA - fmtB;
  });
  return candidates;
}

async function tryDownloadCandidates(candidates, outWav, filters = []) {
  for (const item of candidates.slice(0, 6)) {
    const tmpPath = outWav + ".tmp";
    try {
      const res = await fetch(item.url, {
        headers: { "User-Agent": HEADERS["User-Agent"], Referer: item.foreign_landing_url || "https://openverse.org/" },
        signal: AbortSignal.timeout(15000),
      });
      if (!res.ok) continue;
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1000) continue;
      writeFileSync(tmpPath, buf);
      const args = ["-y", "-i", tmpPath, "-ar", "44100", "-ac", "2"];
      if (filters.length) args.push("-af", filters.join(","));
      args.push(outWav);
      const ff = spawnSync("ffmpeg", args, { encoding: "utf8" });
      if (existsSync(tmpPath)) rmSync(tmpPath, { force: true });
      if (ff.status !== 0) continue;
      const probe = spawnSync(
        "ffprobe",
        ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", outWav],
        { encoding: "utf8" },
      );
      const dur = Number(parseFloat(probe.stdout.trim()).toFixed(3));
      if (Number.isFinite(dur) && dur > 0) {
        return { item, dur };
      }
    } catch {
      if (existsSync(tmpPath)) rmSync(tmpPath, { force: true });
    }
  }
  return null;
}

const sfxDir = resolve("idempotency-keys-reel/assets/sfx");
const bgmDir = resolve("idempotency-keys-reel/assets/bgm");
mkdirSync(sfxDir, { recursive: true });
mkdirSync(bgmDir, { recursive: true });

const credits = [];

// 1. Fetch BGM (>= 25s, <= 240s) from Jamendo/Openverse
const bgmQueries = [
  { q: "electronic ambient", source: "jamendo" },
  { q: "cinematic synth", source: "jamendo" },
  { q: "technology corporate", source: "jamendo" },
  { q: "ambient synth loop", source: null },
];
let bgmResolved = null;
for (const { q, source } of bgmQueries) {
  try {
    const list = await searchOpenverse(q, { minMs: 25000, maxMs: 240000, source });
    if (list.length) {
      bgmResolved = await tryDownloadCandidates(list, resolve(bgmDir, "bgm.wav"), [
        "loudnorm=I=-16:TP=-1.5:LRA=8",
      ]);
      if (bgmResolved) break;
    }
  } catch (e) {
    console.warn(`BGM query "${q}" warn:`, e.message);
  }
}

if (bgmResolved) {
  const { item, dur } = bgmResolved;
  console.log(`BGM resolved: "${item.title}" by ${item.creator} (${item.license}, ${dur}s)`);
  credits.push(
    `- BGM: "${item.title}" by ${item.creator || "Unknown"} (${item.license.toUpperCase()}) — ${item.foreign_landing_url || item.url}`,
  );
} else {
  console.warn("No downloadable Openverse BGM found.");
}

// 2. Fetch SFX cues
const sfxSpecs = [
  { name: "click", queries: ["button click ui", "mouse click", "switch click"], maxMs: 1200 },
  { name: "error", queries: ["error alert", "wrong buzzer", "digital glitch"], maxMs: 2500 },
  { name: "whoosh", queries: ["whoosh transition", "swoosh air", "swipe whoosh"], maxMs: 2200 },
  { name: "lock", queries: ["metallic lock", "latch click", "padlock"], maxMs: 2500 },
  { name: "shield", queries: ["sci fi ping", "forcefield", "radar ping"], maxMs: 2200 },
  { name: "success", queries: ["coin chime", "success ding", "positive chime"], maxMs: 3000 },
  { name: "impact", queries: ["bass hit", "cinematic boom", "sub impact"], maxMs: 3000 },
];

for (const spec of sfxSpecs) {
  let resolved = null;
  for (const q of spec.queries) {
    try {
      const list = await searchOpenverse(q, { minMs: 80, maxMs: spec.maxMs });
      if (list.length) {
        resolved = await tryDownloadCandidates(list, resolve(sfxDir, `${spec.name}.wav`), [
          "loudnorm=I=-16:TP=-1.5:LRA=8",
        ]);
        if (resolved) break;
      }
    } catch (e) {
      console.warn(`SFX "${spec.name}" query "${q}" warn:`, e.message);
    }
  }
  if (resolved) {
    const { item, dur } = resolved;
    console.log(`SFX [${spec.name}]: "${item.title}" (${item.license}, ${dur}s)`);
    credits.push(
      `- SFX (${spec.name}): "${item.title}" by ${item.creator || "Unknown"} (${item.license.toUpperCase()}) — ${item.foreign_landing_url || item.url}`,
    );
  } else {
    console.warn(`SFX [${spec.name}]: no downloadable Openverse match`);
  }
}

writeFileSync(resolve(sfxDir, "CREDITS.md"), `# Audio Credits (CC0 / CC BY via Openverse)\n\n${credits.join("\n")}\n`);
console.log("Done fetching audio assets.");
