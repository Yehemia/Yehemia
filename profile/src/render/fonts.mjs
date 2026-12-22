// Font loading, exact text measurement (opentype.js) and per-card woff2 subsetting (subset-font).
// Editorial pairing: Fraunces (display serif) + Plus Jakarta Sans (UI sans) + IBM Plex Mono (technical mono).
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import opentype from "opentype.js";
import subsetFont from "subset-font";

const FONTS_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "assets", "fonts");

const FILES = {
  regular: "plus-jakarta-sans-400.ttf",
  semibold: "plus-jakarta-sans-600.ttf",
  display: "fraunces-700.ttf",
  displaySemi: "fraunces-500.ttf",
  mono: "ibm-plex-mono-500.ttf",
};

export const FAMILY = {
  regular: "EdSans",
  semibold: "EdSansSemi",
  display: "EdSerif",
  displaySemi: "EdSerifMed",
  mono: "EdMono",
};

// Editorial letter-spacing in em: slightly tight display serif, crisp tracked technical mono.
export const TRACK = {
  regular: -0.005,
  semibold: -0.01,
  display: -0.025,
  displaySemi: -0.015,
  mono: 0.05,
};

const loaded = {};
export async function loadFonts() {
  for (const [key, filename] of Object.entries(FILES)) {
    const raw = await readFile(path.join(FONTS_DIR, filename));
    loaded[key] = {
      font: opentype.parse(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)),
      raw,
    };
  }
  return loaded;
}

export function width(text, f, size) {
  const t = String(text);
  return loaded[f].font.getAdvanceWidth(t, size) + TRACK[f] * size * Math.max(0, t.length - 1);
}

export function fit(text, f, maxSize, maxWidth, minSize = 9) {
  let s = maxSize;
  while (s > minSize && width(text, f, s) > maxWidth) s -= 1;
  return s;
}

export function truncate(text, f, size, maxWidth) {
  let t = String(text);
  if (width(t, f, size) <= maxWidth) return t;
  while (t.length > 1 && width(t + "…", f, size) > maxWidth) t = t.slice(0, -1);
  return t + "…";
}

// Subset each face to the glyphs actually used in `textContent` and emit @font-face CSS.
export async function fontFaces(textContent, used = Object.values(FAMILY)) {
  const chars = textContent + "…0123456789";
  const faces = [];
  for (const [key, fam] of Object.entries(FAMILY)) {
    if (!used.includes(fam)) continue;
    const sub = await subsetFont(loaded[key].raw, chars, { targetFormat: "woff2" });
    faces.push(`@font-face{font-family:${fam};src:url(data:font/woff2;base64,${sub.toString("base64")}) format("woff2");}`);
  }
  return faces.join("\n");
}

// Greedy word wrap into at most `lines` lines; the last line is truncated with an ellipsis.
export function wrap(text, f, size, maxWidth, lines = 2) {
  const words = String(text).replace(/\s+/g, " ").trim().split(" ");
  const out = [];
  let cur = "";
  for (let i = 0; i < words.length; i++) {
    const cand = cur ? `${cur} ${words[i]}` : words[i];
    if (width(cand, f, size) <= maxWidth || !cur) { cur = cand; continue; }
    if (out.length === lines - 1) { cur = words.slice(i - (cur.split(" ").length), words.length).join(" "); break; }
    out.push(cur);
    cur = words[i];
  }
  out.push(cur);
  if (out.length > lines) out.length = lines;
  out[out.length - 1] = truncate(out[out.length - 1], f, size, maxWidth);
  return out;
}
