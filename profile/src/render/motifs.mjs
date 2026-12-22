// Original Swiss Editorial geometric SVG motifs: crosshairs, drafting rulers, double rules,
// index headers, linear vernier gauges, and the bespoke Salatiga compass/elevation emblem.
import { n2, text, label, box, drawAttrs, delayed } from "./svg.mjs";
import { R } from "./theme.mjs";

// Swiss registration crosshair (+) with a precision center gap.
export function crosshair(cx, cy, size = 7, color = "#181A1F", opacity = 0.55) {
  const g = size * 0.28;
  const d =
    `M${n2(cx - size)} ${n2(cy)}H${n2(cx - g)}` +
    `M${n2(cx + g)} ${n2(cy)}H${n2(cx + size)}` +
    `M${n2(cx)} ${n2(cy - size)}V${n2(cy - g)}` +
    `M${n2(cx)} ${n2(cy + g)}V${n2(cy + size)}`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1" stroke-opacity="${opacity}"/>`;
}

// Subtle framing corner brackets (architectural crop marks).
export function cornerMarks(w, h, inset = 12, len = 7, color = "#181A1F", opacity = 0.25) {
  const x0 = inset, y0 = inset, x1 = w - inset, y1 = h - inset;
  const d =
    `M${n2(x0)} ${n2(y0 + len)}V${n2(y0)}H${n2(x0 + len)}` +
    `M${n2(x1 - len)} ${n2(y0)}H${n2(x1)}V${n2(y0 + len)}` +
    `M${n2(x0)} ${n2(y1 - len)}V${n2(y1)}H${n2(x0 + len)}` +
    `M${n2(x1 - len)} ${n2(y1)}H${n2(x1)}V${n2(y1 - len)}`;
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1" stroke-opacity="${opacity}"/>`;
}

// Precision drafting / vernier scale ruler ticks.
export function rulerTicks(x, y, length, { step = 8, majorEvery = 5, hMinor = 4, hMajor = 9, color = "#181A1F", opacity = 0.4, flip = false } = {}) {
  const dir = flip ? -1 : 1;
  const count = Math.floor(length / step);
  let d = `M${n2(x)} ${n2(y)}H${n2(x + length)}`;
  for (let i = 0; i <= count; i++) {
    const tx = x + i * step;
    const th = i % majorEvery === 0 ? hMajor : hMinor;
    d += `M${n2(tx)} ${n2(y)}V${n2(y + dir * th)}`;
  }
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="1" stroke-opacity="${opacity}"/>`;
}

// Classic Swiss double hairline divider (1.5px primary rule + 0.5px secondary rule, 3px apart).
export function doubleRule(x, y, w, { primary, secondary, delay = 0.15 } = {}) {
  return (
    `<path d="M${n2(x)} ${n2(y)}H${n2(x + w)}" fill="none" stroke="${primary}" stroke-width="1.5"${drawAttrs(delay)}/>` +
    `<path d="M${n2(x)} ${n2(y + 3.5)}H${n2(x + w)}" fill="none" stroke="${secondary || primary}" stroke-width="0.75" stroke-opacity="0.65"${drawAttrs(delay + 0.08)}/>`
  );
}

// Standardized numbered editorial section header inside a card ("02 / EXPERIENCE").
export function indexHeader(x, y, w, num, title, rightNote, { accent, text: fg, muted, rule, delay = 0.12 } = {}) {
  let s = label(x, y, num, { fill: accent, size: 10.5 });
  s += label(x + 24, y, `/ ${title}`, { fill: muted, size: 10.5 });
  if (rightNote) s += text(x + w, y, rightNote, { f: "mono", size: 10, fill: muted, anchor: "end" });
  s += doubleRule(x, y + 10, w, { primary: fg, secondary: rule, delay });
  return s;
}

// Precision horizontal gauge with vernier scale ticks (replaces circular rings).
export function linearGauge(x, y, w, h, pct, { fill, track, tickColor, delay = 0.4 } = {}) {
  const p = Math.max(0, Math.min(1, pct));
  const fw = Math.max(4, w * p);
  let s = box(x, y, w, h, { r: R.chip, fill: track });
  s += delayed(box(x, y, fw, h, { r: R.chip, fill }), "sweep", delay);
  // quarter marks
  for (let i = 1; i < 4; i++) {
    const tx = x + (w * i) / 4;
    s += `<line x1="${n2(tx)}" y1="${n2(y + h + 2)}" x2="${n2(tx)}" y2="${n2(y + h + 6)}" stroke="${tickColor || fill}" stroke-width="1" stroke-opacity="0.45"/>`;
  }
  return s;
}

// Bespoke Swiss Editorial Compass + Elevation Diagram for Yehemia's Hero Dossier (Salatiga).
// Pure precision geometry: graduated dial ring, cardinal axes, subtle ridge profile, Coral needle.
export function compassEmblem(cx, cy, r, { ink, slate, coral, paper }) {
  let s = "";
  // Outer graduated dial ring
  s += `<circle cx="${n2(cx)}" cy="${n2(cy)}" r="${n2(r)}" fill="none" stroke="${ink}" stroke-width="1" stroke-opacity="0.3"/>`;
  s += `<circle cx="${n2(cx)}" cy="${n2(cy)}" r="${n2(r * 0.72)}" fill="none" stroke="${ink}" stroke-width="0.75" stroke-dasharray="2 3" stroke-opacity="0.35"/>`;

  // 36 degree tick marks around the perimeter
  let ticks = "";
  for (let i = 0; i < 36; i++) {
    const a = (i * 10 * Math.PI) / 180;
    const major = i % 9 === 0;
    const mid = i % 3 === 0;
    const r0 = r - (major ? 9 : mid ? 6 : 3.5);
    ticks += `M${n2(cx + r0 * Math.cos(a))} ${n2(cy + r0 * Math.sin(a))}L${n2(cx + r * Math.cos(a))} ${n2(cy + r * Math.sin(a))}`;
  }
  s += `<path d="${ticks}" fill="none" stroke="${ink}" stroke-width="1" stroke-opacity="0.55"/>`;

  // Cardinal crosshair axes extending slightly beyond ring
  s += crosshair(cx, cy, r + 8, ink, 0.25);

  // Subtle mountain ridge / elevation curve clipped inside the inner dial (nod to Salatiga & hiking)
  const ir = r * 0.68;
  const baseY = cy + ir * 0.32;
  const ridge = `M${n2(cx - ir * 0.92)} ${n2(baseY)}L${n2(cx - ir * 0.42)} ${n2(cy - ir * 0.05)}L${n2(cx - ir * 0.14)} ${n2(cy + ir * 0.12)}L${n2(cx + ir * 0.18)} ${n2(cy - ir * 0.42)}L${n2(cx + ir * 0.56)} ${n2(cy + ir * 0.04)}L${n2(cx + ir * 0.92)} ${n2(baseY)}`;
  s += `<path d="${ridge}" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linejoin="round"${drawAttrs(0.35)}/>`;
  s += `<line x1="${n2(cx - ir * 0.92)}" y1="${n2(baseY)}" x2="${n2(cx + ir * 0.92)}" y2="${n2(baseY)}" stroke="${ink}" stroke-width="0.8" stroke-opacity="0.35"/>`;

  // Coral summit / north indicator needle & crisp pivot
  const peakX = cx + ir * 0.18, peakY = cy - ir * 0.42;
  s += `<line x1="${n2(peakX)}" y1="${n2(peakY)}" x2="${n2(peakX)}" y2="${n2(cy - r + 10)}" stroke="${coral}" stroke-width="1.2" stroke-dasharray="2 2"/>`;
  s += delayed(`<circle cx="${n2(peakX)}" cy="${n2(peakY)}" r="4" fill="${coral}" stroke="${ink}" stroke-width="1.2"/>`, "pop", 0.55);
  s += `<circle cx="${n2(cx)}" cy="${n2(cy)}" r="2.2" fill="${paper}" stroke="${slate}" stroke-width="1"/>`;

  // Cardinal micro-labels
  s += label(cx, cy - r - 11, "N", { fill: ink, size: 8.5, anchor: "middle" });
  s += label(cx + r + 13, cy + 3, "E", { fill: slate, size: 8, anchor: "start" });
  s += label(cx - r - 13, cy + 3, "W", { fill: slate, size: 8, anchor: "end" });
  return s;
}
