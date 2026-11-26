import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const wordsMeta = JSON.parse(readFileSync(resolve("idempotency-keys-reel/assets/voice/words.json"), "utf8"));
const words = wordsMeta.words;

const groups = [];
let buf = [];
for (let i = 0; i < words.length; i++) {
  const w = words[i];
  buf.push(w);
  const next = words[i + 1];
  const pause = next ? next.start - w.end : 999;
  const endsSentence = /[.?!,]$/.test(w.text);
  if (buf.length >= 4 || endsSentence || pause >= 0.16 || !next) {
    groups.push(buf);
    buf = [];
  }
}

const groupData = groups.map((g, idx) => {
  const rawStart = g[0].start;
  const start = idx === 0 && rawStart < 0.1 ? 0.08 : Math.max(0, Number((rawStart - 0.04).toFixed(3)));
  const nextGroupStart = idx + 1 < groups.length ? Math.max(0, groups[idx + 1][0].start - 0.04) : g[g.length - 1].end + 0.35;
  const naturalEnd = g[g.length - 1].end + 0.18;
  const end = Number(Math.min(naturalEnd, nextGroupStart - 0.02).toFixed(3));
  return {
    id: `cg-${idx}`,
    start,
    end: Math.max(start + 0.25, end),
    words: g.map((w) => ({
      id: w.id,
      s: Math.max(start, w.start),
      e: Math.min(Math.max(start + 0.25, end) - 0.05, Math.max(Math.max(start, w.start) + 0.06, w.end)),
    })),
    rawWords: g,
  };
});

const htmlGroups = groupData
  .map((g) => {
    const spans = g.rawWords
      .map((w) => `<span id="cw-${w.id}" class="cw">${w.text.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>`)
      .join(" ");
    return `      <div id="${g.id}" class="cap-group">${spans}</div>`;
  })
  .join("\n");

const compactSpec = JSON.stringify(groupData.map(({ id, start, end, words: w }) => [id, start, end, w.map((x) => [x.id, x.s, x.e])]));

const template = `<template>
  <style>
    #root {
      position: absolute;
      inset: 0;
      pointer-events: none;
      font-family: "Inter", sans-serif;
    }
    #cap-band {
      position: absolute;
      left: 120px;
      top: 1110px;
      width: 650px;
      height: 120px;
      display: flex;
      align-items: center;
      justify-content: flex-start;
    }
    .cap-group {
      position: absolute;
      left: 0;
      top: 50%;
      transform: translateY(-50%);
      max-width: 650px;
      padding: 12px 22px;
      border-radius: 16px;
      background: rgba(9, 13, 22, 0.78);
      border: 2px solid rgba(51, 65, 85, 0.7);
      font-family: "Inter", sans-serif;
      font-size: 40px;
      font-weight: 800;
      line-height: 1.22;
      color: #f8fafc;
      text-align: left;
      visibility: hidden;
      opacity: 0;
      overflow: visible;
      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.5);
    }
    .cw {
      color: #f8fafc;
    }
  </style>

  <div id="root" data-composition-id="captions" data-width="1080" data-height="1920">
    <div id="cap-band">
${htmlGroups}
    </div>
  </div>

  <script>
    const tl = gsap.timeline({ paused: true });
    const spec = ${compactSpec};
    for (const [id, start, end, wList] of spec) {
      const sel = "#" + id;
      tl.set(sel, { opacity: 0, visibility: "visible" }, start);
      tl.to(sel, { opacity: 1, duration: 0.1, ease: "power3.out" }, start);
      for (const [wid, ws, we] of wList) {
        tl.set("#cw-" + wid, { color: "#F59E0B" }, ws);
        tl.set("#cw-" + wid, { color: "#F8FAFC" }, we);
      }
      tl.to(sel, { opacity: 0, duration: 0.1, ease: "power2.in" }, Math.max(start + 0.12, Number((end - 0.1).toFixed(3))));
      tl.set(sel, { opacity: 0, visibility: "hidden" }, end);
    }
    window.__timelines["captions"] = tl;
  </script>
</template>
`;

writeFileSync(resolve("idempotency-keys-reel/compositions/captions.html"), template);
console.log(`Wrote compact captions.html (${template.split("\n").length} lines, ${groupData.length} groups).`);
