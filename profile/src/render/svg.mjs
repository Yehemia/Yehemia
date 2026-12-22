// Core SVG primitives for Swiss Editorial Dossier cards.
// Deterministic output, zero external resources, single-play motion respecting prefers-reduced-motion.
import { FAMILY, TRACK, fontFaces, width } from "./fonts.mjs";
import { R, GUTTER, GUTTER_Y } from "./theme.mjs";

export const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export const fmt = (n) => Number(n).toLocaleString("en-US");
export const n2 = (v) => +v.toFixed(2);

// ---------- per-card state (ids + stagger), reset by svgCard
let delayStep = 0, uid = 0;
export function resetAnim() { delayStep = 0; uid = 0; }
export const id = (p) => `${p}${++uid}`;

// ---------- typography
export function text(x, y, str, { f = "regular", size = 14, fill, anchor = "start", opacity = 1, cls = "", extra = "" } = {}) {
  const ls = (TRACK[f] * size).toFixed(2);
  return `<text x="${n2(x)}" y="${n2(y)}" font-family="${FAMILY[f]}" font-size="${size}" letter-spacing="${ls}" fill="${fill}"${
    anchor !== "start" ? ` text-anchor="${anchor}"` : ""
  }${opacity !== 1 ? ` fill-opacity="${opacity}"` : ""}${cls ? ` class="${cls}"` : ""}${extra}>${esc(str)}</text>`;
}

export const label = (x, y, str, o = {}) => text(x, y, String(str).toUpperCase(), { f: "mono", size: 10.5, ...o });

// ---------- crisp architectural frames (sharp 0..6px circular corners, zero Apple squircles)
export function boxPath(x, y, w, h, r = R.panel) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  const X = x + w, Y = y + h;
  if (rr <= 0.01) return `M${n2(x)} ${n2(y)}H${n2(X)}V${n2(Y)}H${n2(x)}Z`;
  return `M${n2(x + rr)} ${n2(y)}H${n2(X - rr)}A${n2(rr)} ${n2(rr)} 0 0 1 ${n2(X)} ${n2(y + rr)}` +
    `V${n2(Y - rr)}A${n2(rr)} ${n2(rr)} 0 0 1 ${n2(X - rr)} ${n2(Y)}` +
    `H${n2(x + rr)}A${n2(rr)} ${n2(rr)} 0 0 1 ${n2(x)} ${n2(Y - rr)}` +
    `V${n2(y + rr)}A${n2(rr)} ${n2(rr)} 0 0 1 ${n2(x + rr)} ${n2(y)}Z`;
}

export function box(x, y, w, h, { r = R.panel, fill = "none", stroke, sw = 1, opacity, cls, extra = "" } = {}) {
  return `<path d="${boxPath(x, y, w, h, r)}" fill="${fill}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ""}${
    opacity != null ? ` fill-opacity="${opacity}"` : ""}${cls ? ` class="${cls}"` : ""}${extra}/>`;
}

export const panel = (x, y, w, h, t, o = {}) => box(x, y, w, h, { r: R.panel, fill: t.panel, stroke: t.rule, ...o });

export const cell = (x, y, s, fill, o) =>
  `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(s)}" height="${n2(s)}" rx="${R.cell}" fill="${fill}"${o != null && o !== 1 ? ` fill-opacity="${n2(o)}"` : ""}/>`;

// Crisp editorial spec tag (r = R.chip = 2px, never rounded pills). Returns { markup, w }.
export function tag(x, y, str, { fill = "none", color, stroke, f = "mono", size = 10, h = 22, upper = true, padX = 8 } = {}) {
  const s = upper ? String(str).toUpperCase() : String(str);
  const w = Math.ceil(width(s, f, size) + padX * 2);
  return {
    w,
    markup: box(x, y, w, h, { r: R.chip, fill, stroke }) + text(x + padX, y + h / 2 + size * 0.35, s, { f, size, fill: color }),
  };
}

// ---------- disciplined single-play motion (no infinite floating or pulsing loops)
export function anim(content, kind = "rise", tx = 0, ty = 0, extraDelay = 0) {
  const d = (delayStep++ * 0.05 + extraDelay).toFixed(2);
  const inner = `<g class="${kind}" style="animation-delay:${d}s">${content}</g>`;
  return tx || ty ? `<g transform="translate(${n2(tx)} ${n2(ty)})">${inner}</g>` : inner;
}

export const delayed = (content, kind, delay) =>
  `<g class="${kind}" style="animation-delay:${delay.toFixed(2)}s">${content}</g>`;

export const drawAttrs = (delay = 0.25) =>
  ` pathLength="1" stroke-dasharray="1" class="draw" style="animation-delay:${delay.toFixed(2)}s"`;

// Odometer digit-roll: each digit is a 0-9 strip clipped to one glyph box, resting on its final value.
export function rollNumber(x, y, str, { f = "display", size, fill, anchor = "start", delay = 0.2, stagger = 0.06, opacity } = {}) {
  const s = String(str);
  const total = width(s, f, size);
  let cx = anchor === "end" ? x - total : anchor === "middle" ? x - total / 2 : x;
  const L = size * 1.15;
  const cid = id("dr");
  const top = y - size * 0.86, hgt = size * 1.08;
  let out = `<clipPath id="${cid}"><rect x="${n2(cx - size * 0.1)}" y="${n2(top)}" width="${n2(total + size * 0.2)}" height="${n2(hgt)}"/></clipPath><g clip-path="url(#${cid})">`;
  let di = 0;
  const ls = TRACK[f] * size;
  for (const ch of s) {
    const cw = width(ch, f, size) + ls;
    if (/\d/.test(ch)) {
      const d = Number(ch);
      let strip = "";
      for (let k = 0; k <= 9; k++) strip += text(cx + cw / 2 - ls / 2, y + (k - d) * L, k, { f, size, fill, anchor: "middle", opacity: opacity ?? 1 });
      const dl = delay + di * stagger;
      out += `<g class="roll" style="--from:${n2(d * L)}px;animation-delay:${dl.toFixed(2)}s">${strip}</g>`;
      di++;
    } else {
      out += text(cx, y, ch, { f, size, fill, opacity: opacity ?? 1 });
    }
    cx += cw;
  }
  return out + "</g>";
}

const KEYFRAMES = `
.rise{animation:rise .55s cubic-bezier(.2,.8,.2,1) both}
.fade{animation:fade .6s ease-out both}
.pop{transform-box:fill-box;transform-origin:center;animation:pop .5s cubic-bezier(.2,.8,.2,1) both}
.grow{transform-box:fill-box;transform-origin:bottom;animation:grow .65s cubic-bezier(.2,.8,.2,1) both}
.sweep{transform-box:fill-box;transform-origin:left;animation:sweep .7s cubic-bezier(.2,.8,.2,1) both}
.roll{animation:roll .8s cubic-bezier(.16,1,.3,1) both}
.draw{animation:draw .75s cubic-bezier(.45,0,.2,1) both}
@keyframes rise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@keyframes pop{from{opacity:0;transform:scale(.82)}to{opacity:1;transform:none}}
@keyframes grow{from{transform:scaleY(0)}to{transform:none}}
@keyframes sweep{from{transform:scaleX(0)}to{transform:none}}
@keyframes roll{from{transform:translateY(var(--from))}to{transform:none}}
@keyframes draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;

// Assemble a full editorial sheet SVG with transparent gutter padding.
export async function svgCard(w, h, body, title, { bg, stroke, decor = "", r = R.frame }) {
  const G = GUTTER, GY = GUTTER_Y, W = w + G * 2, H = h + GY * 2;
  const fams = [...new Set([...(body + title).matchAll(/font-family="([^"]+)"/g)].map((m) => m[1]))];
  const textContent = [...body.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1]).join("")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
  const faces = await fontFaces(textContent, fams);
  const frame = boxPath(0, 0, w, h, r);
  const out = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title>
<style>${faces}${KEYFRAMES}</style>
<defs><clipPath id="card"><path d="${frame}"/></clipPath></defs>
<g transform="translate(${G} ${GY})">
${bg && bg !== "none" ? `<path d="${frame}" fill="${bg}"${stroke ? ` stroke="${stroke}" stroke-width="1"` : ""}/>` : ""}
<g clip-path="url(#card)">${decor}</g>
${body}
</g>
</svg>`;
  resetAnim();
  return out;
}
