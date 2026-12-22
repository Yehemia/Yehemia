// Row 2 (Left, 40%): GitHub Contributions Ledger on adaptive Light/Dark editorial sheet.
import { text, label, anim, rollNumber, fmt } from "../render/svg.mjs";
import { fit } from "../render/fonts.mjs";
import { R } from "../render/theme.mjs";
import { indexHeader } from "../render/motifs.mjs";
import { W } from "./kit.mjs";

export const ROW_H = 440; // shared with activity.mjs (w60)

export function tiles({ stats, profile }) {
  return [
    {
      key: "stats",
      slot: "w40",
      group: "stats",
      href: `https://github.com/${profile.handle}`,
      alt: `GitHub stats: ${fmt(stats.allTime.contributions)} contributions all time`,
      draw: (t) => draw(stats, t),
    },
  ];
}

function draw(stats, t) {
  const w = W.w40, h = ROW_H, P = R.pad;
  const iw = w - P * 2;
  const a = stats.allTime, r = stats.recent;
  const since = stats.createdAt.slice(0, 4);

  let b = anim(
    indexHeader(P, P + 10, iw, "01", "CONTRIBUTIONS", stats.sample ? `SAMPLE · SINCE ${since}` : `SINCE ${since}`, {
      accent: t.accent,
      text: t.ruleStrong,
      muted: t.muted,
      rule: t.rule,
    }),
    "fade"
  );

  // Giant editorial serif metric
  const n = fmt(a.contributions);
  const size = fit(n, "display", 78, iw);
  const numY = P + 40 + size * 0.85;
  b += anim(rollNumber(P - 2, numY, n, { size, fill: t.text, delay: 0.2 }), "rise");
  b += anim(text(P, numY + 26, "contributions, all time", { f: "displaySemi", size: 17, fill: t.text }), "rise");
  b += anim(text(P, numY + 46, `+${fmt(r.contributions)} in the last 12 months`, { f: "mono", size: 11, fill: t.accent }), "fade");

  // 2 x 3 Swiss hairline-ruled ledger table (generous 150px per cell)
  const items = [
    ["Commits", a.commits],
    ["Pull requests", a.prs],
    ["Code reviews", a.reviews],
    ["Issues", a.issues],
    ["Stars earned", stats.repos.stars],
    ["Followers", stats.followers],
  ];
  const topY = numY + 66;
  const tableH = h - P - topY;
  const rowH = tableH / 3;
  const colW = iw / 2;

  // Outer top/bottom rules + inner dividers
  b += `<line x1="${P}" y1="${topY}" x2="${w - P}" y2="${topY}" stroke="${t.ruleStrong}" stroke-width="1"/>`;
  b += `<line x1="${P + colW}" y1="${topY}" x2="${P + colW}" y2="${topY + tableH}" stroke="${t.rule}" stroke-width="1"/>`;
  for (let row = 1; row <= 3; row++) {
    const ry = topY + row * rowH;
    b += `<line x1="${P}" y1="${ry}" x2="${w - P}" y2="${ry}" stroke="${t.rule}" stroke-width="1"/>`;
  }

  items.forEach(([lab, val], i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const cx = P + col * colW + (col === 1 ? 14 : 2);
    const cy = topY + row * rowH;
    const vs = fmt(val);
    let c = label(0, 18, lab, { fill: t.faint, size: 9.5 });
    c += rollNumber(0, rowH - 14, vs, { size: fit(vs, "display", 28, colW - 20), fill: t.text, delay: 0.35 + i * 0.05 });
    b += anim(c, "rise", cx, cy);
  });

  return { w, h, body: b, bg: t.surface, stroke: t.rule, title: `GitHub stats: ${n} contributions all time` };
}
