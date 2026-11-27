import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const wordsMeta = JSON.parse(readFileSync(resolve("assets/voice/words.json"), "utf8"));

// Split em-dash joined tokens proportionally so terms like "Razorpay" and "duplicate orders" highlight cleanly
const words = [];
for (const w of wordsMeta.words) {
  if (w.text.includes("—") && !w.text.endsWith("—")) {
    const parts = w.text.split("—");
    const totalChars = parts.reduce((acc, p) => acc + Math.max(1, p.length), 0);
    let cursor = w.start;
    const span = Math.max(0.12, w.end - w.start);
    parts.forEach((p, idx) => {
      const pieceText = idx < parts.length - 1 ? `${p}—` : p;
      const frac = Math.max(1, p.length) / totalChars;
      const dur = span * frac;
      const pStart = Number(cursor.toFixed(3));
      const pEnd = idx === parts.length - 1 ? w.end : Number((cursor + dur).toFixed(3));
      cursor += dur;
      words.push({
        id: `w${words.length}`,
        text: pieceText,
        start: pStart,
        end: Math.max(pStart + 0.06, pEnd),
      });
    });
  } else {
    words.push({ ...w, id: `w${words.length}` });
  }
}

function isKeyTerm(rawText, prevRawText = "", nextRawText = "") {
  const clean = rawText.toLowerCase().replace(/[^a-z0-9]/g, "");
  const prevClean = prevRawText.toLowerCase().replace(/[^a-z0-9]/g, "");
  const nextClean = nextRawText.toLowerCase().replace(/[^a-z0-9]/g, "");
  if (
    clean === "idempotency" ||
    clean === "recovery" ||
    clean === "razorpay" ||
    clean === "reconcile" ||
    clean === "reconciliation" ||
    clean === "paymentorder" ||
    clean === "uncertain" ||
    clean === "crashes"
  ) {
    return true;
  }
  if (clean === "duplicate" && nextClean.startsWith("order")) return true;
  if (clean.startsWith("order") && prevClean === "duplicate") return true;
  return false;
}

const groups = [];
let buf = [];
for (let i = 0; i < words.length; i++) {
  const w = words[i];
  buf.push(w);
  const next = words[i + 1];
  const pause = next ? next.start - w.end : 999;
  const endsPhrase = /[.?!,:—]$/.test(w.text);
  if (buf.length >= 4 || endsPhrase || pause >= 0.16 || !next) {
    groups.push(buf);
    buf = [];
  }
}

const groupData = groups.map((g, idx) => {
  const rawStart = g[0].start;
  const start = idx === 0 && rawStart < 0.12 ? 0.1 : Math.max(0, Number((rawStart - 0.04).toFixed(3)));
  const nextGroupStart = idx + 1 < groups.length ? Math.max(0, groups[idx + 1][0].start - 0.04) : g[g.length - 1].end + 0.35;
  const naturalEnd = g[g.length - 1].end + 0.18;
  const end = Number(Math.min(naturalEnd, nextGroupStart - 0.02).toFixed(3));
  return {
    id: `cg-${idx}`,
    start,
    end: Math.max(start + 0.25, end),
    words: g.map((w, wi) => {
      const prevText = wi > 0 ? g[wi - 1].text : "";
      const nextText = wi + 1 < g.length ? g[wi + 1].text : "";
      const key = isKeyTerm(w.text, prevText, nextText);
      return {
        id: w.id,
        s: Math.max(start, w.start),
        e: Math.min(Math.max(start + 0.25, end) - 0.05, Math.max(Math.max(start, w.start) + 0.06, w.end)),
        key,
      };
    }),
    rawWords: g,
  };
});

const htmlGroups = groupData
  .map((g) => {
    const spans = g.rawWords
      .map((w, wi) => {
        const meta = g.words[wi];
        const cls = meta.key ? "cw key-term" : "cw";
        return `<span id="cw-${w.id}" class="${cls}">${w.text.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</span>`;
      })
      .join(" ");
    return `      <div id="${g.id}" class="cap-group">${spans}</div>`;
  })
  .join("\n");

const compactSpec = JSON.stringify(
  groupData.map(({ id, start, end, words: w }) => [id, start, end, w.map((x) => [x.id, x.s, x.e, x.key ? 1 : 0])]),
);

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
      left: 70px;
      top: 1375px;
      width: 940px;
      height: 150px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .cap-group {
      position: absolute;
      left: 0;
      right: 0;
      margin: 0 auto;
      width: fit-content;
      max-width: 920px;
      top: 50%;
      transform: translateY(-50%);
      padding: 16px 32px;
      border-radius: 20px;
      background: rgba(9, 13, 22, 0.88);
      border: 2.5px solid rgba(99, 102, 241, 0.5);
      font-family: "Inter", sans-serif;
      font-size: 46px;
      font-weight: 800;
      line-height: 1.24;
      color: #f8fafc;
      text-align: center;
      visibility: hidden;
      opacity: 0;
      overflow: visible;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.6);
    }
    .cw {
      color: #f8fafc;
    }
    .cw.key-term {
      color: #60a5fa;
      text-decoration: underline;
      text-decoration-color: rgba(96, 165, 250, 0.55);
      text-underline-offset: 4px;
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
      for (const [wid, ws, we, isKey] of wList) {
        tl.set("#cw-" + wid, { color: isKey ? "#A78BFA" : "#34D399" }, ws);
        tl.set("#cw-" + wid, { color: isKey ? "#60A5FA" : "#F8FAFC" }, we);
      }
      tl.to(sel, { opacity: 0, duration: 0.1, ease: "power2.in" }, Math.max(start + 0.12, Number((end - 0.1).toFixed(3))));
      tl.set(sel, { opacity: 0, visibility: "hidden" }, end);
    }
    window.__timelines["captions"] = tl;
  </script>
</template>
`;

writeFileSync(resolve("compositions/captions.html"), template);
console.log(`Wrote captions.html (${template.split("\n").length} lines, ${groupData.length} groups).`);
