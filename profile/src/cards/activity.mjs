// Row 2 (Right, 60%): Contribution Cadence, 52-Week Matrix & 12-Month Stepped Volume (Loud Slate).
import { text, label, anim, box, rollNumber, cell, delayed, fmt } from "../render/svg.mjs";
import { width, truncate } from "../render/fonts.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { doubleRule, rulerTicks, linearGauge } from "../render/motifs.mjs";
import { W } from "./kit.mjs";
import { ROW_H } from "./stats.mjs";

const C = LOUD.rhythm;

export function tiles({ stats, profile }) {
  return [
    {
      key: "activity",
      slot: "w60",
      group: "stats",
      href: `https://github.com/${profile.handle}`,
      alt: `${stats.activity.longestStreak}-day longest streak, ${stats.persona.label}`,
      draw: () => draw(stats),
    },
  ];
}

function draw(stats) {
  const w = W.w60, h = ROW_H, P = R.pad;
  const iw = w - P * 2;
  const act = stats.activity;

  let b = "";
  b += anim(label(P, P + 10, stats.sample ? "TELEMETRY · SAMPLE DATA" : "TELEMETRY · 12 MONTHS", { fill: C.accent, size: 10 }), "fade");
  b += anim(label(w - P, P + 10, stats.persona.label, { fill: C.sub, size: 10, anchor: "end" }), "fade");
  b += doubleRule(P, P + 20, iw, { primary: C.fg, secondary: C.rule, delay: 0.14 });

  // Top split: Streak figure on left, Active Days linear vernier gauge on right
  const topY = P + 40;
  const n = String(act.longestStreak);
  b += anim(rollNumber(P - 2, topY + 56, n, { size: 70, fill: C.accent, delay: 0.22 }), "rise");
  const nw = width(n, "display", 70);
  b += anim(text(P + nw + 10, topY + 28, "days", { f: "displaySemi", size: 22, fill: C.fg }), "rise");
  b += anim(text(P + nw + 10, topY + 48, "longest streak", { f: "mono", size: 10.5, fill: C.sub }), "fade");
  b += anim(text(P, topY + 72, truncate(stats.persona.why, "regular", 12, iw - 210), { size: 12, fill: C.sub }), "fade");

  // Right gauge (replaces circular ring)
  const gw = 186, gx = w - P - gw;
  const pct = act.activeDays / 365;
  b += anim(label(gx, topY + 14, "DAYS ACTIVE", { fill: C.faint, size: 9.5 }), "fade");
  b += anim(text(w - P, topY + 16, `${Math.round(pct * 100)}%`, { f: "display", size: 24, fill: C.fg, anchor: "end" }), "rise");
  b += linearGauge(gx, topY + 28, gw, 10, pct, { fill: C.accent, track: C.panel, tickColor: C.fg, delay: 0.35 });
  b += anim(text(gx, topY + 56, `${act.activeDays} / 365 days`, { f: "mono", size: 10, fill: C.sub }), "fade");
  if (act.currentStreak > 0) {
    b += anim(text(w - P, topY + 56, `cur ${act.currentStreak}d`, { f: "mono", size: 10, fill: C.accent, anchor: "end" }), "fade");
  }

  // Middle: 52-week sharp square contribution matrix
  const matY = topY + 104;
  b += anim(label(P, matY - 6, "52-WEEK MATRIX", { fill: C.faint, size: 9 }), "fade");
  const days = stats.recent.days;
  const offset = days[0]?.weekday ?? 0;
  const cols = Math.ceil((days.length + offset) / 7);
  const gap = 2, cs = (iw - (cols - 1) * gap) / cols;
  const max = Math.max(...days.map((d) => d.contributionCount), 1);
  let cells = "";
  days.forEach((d, i) => {
    const idx = i + offset, col = Math.floor(idx / 7), row = idx % 7, v = d.contributionCount;
    const fill = v ? PAL.yellow : C.panel;
    const op = v ? 0.32 + 0.68 * Math.min(1, Math.sqrt(v / max)) : 0.7;
    cells += delayed(cell(col * (cs + gap), row * (cs + gap), cs, fill, op), "pop", 0.35 + (col + row) * 0.008);
  });
  b += `<g transform="translate(${P} ${matY + 4})">${cells}</g>`;

  // Bottom: 12-month stepped bar chart with drafting ruler baseline & Coral peak callout
  const chartLabelY = matY + 7 * (cs + gap) + 28;
  b += `<line x1="${P}" y1="${chartLabelY - 14}" x2="${w - P}" y2="${chartLabelY - 14}" stroke="${C.rule}" stroke-width="1"/>`;
  b += anim(label(P, chartLabelY, "MONTHLY VOLUME", { fill: C.faint, size: 9 }), "fade");

  const months = stats.activity.monthly.slice(-12);
  const mMax = Math.max(...months.map(([, v]) => v), 1);
  b += anim(text(w - P, chartLabelY, `PEAK ${fmt(mMax)}`, { f: "mono", size: 9.5, fill: C.accent, anchor: "end" }), "fade");

  const cy0 = chartLabelY + 14;
  const chH = h - P - 22 - cy0;
  const bgap = 6, bw = (iw - (months.length - 1) * bgap) / Math.max(months.length, 1);
  // Subtle horizontal midpoint guide
  b += `<line x1="${P}" y1="${+(cy0 + chH / 2).toFixed(1)}" x2="${w - P}" y2="${+(cy0 + chH / 2).toFixed(1)}" stroke="${C.rule}" stroke-width="0.75" stroke-dasharray="2 3"/>`;

  months.forEach(([m, v], i) => {
    const bh = Math.max(4, (v / mMax) * (chH - 8));
    const bx = P + i * (bw + bgap);
    const by = cy0 + chH - bh;
    const isMax = v === mMax;
    b += delayed(
      box(bx, by, bw, bh, { r: R.chip, fill: isMax ? PAL.yellow : PAL.paper, opacity: isMax ? 1 : 0.3 }),
      "grow",
      0.45 + i * 0.03
    );
    if (isMax) {
      b += delayed(`<rect x="${+(bx + bw / 2 - 3).toFixed(1)}" y="${+(by - 8).toFixed(1)}" width="6" height="4" fill="${PAL.coral}"/>`, "pop", 0.75);
    }
    b += text(bx + bw / 2, cy0 + chH + 16, "JFMAMJJASOND"[Number(m.slice(5, 7)) - 1], {
      f: "mono",
      size: 9.5,
      fill: isMax ? C.accent : C.sub,
      anchor: "middle",
    });
  });
  b += rulerTicks(P, cy0 + chH, iw, { step: bw + bgap, majorEvery: 3, hMinor: 3, hMajor: 5, color: C.fg, opacity: 0.35 });

  return { w, h, body: b, bg: C.bg, stroke: C.ruleStrong, title: `${act.longestStreak}-day longest streak. ${stats.persona.label}.` };
}
