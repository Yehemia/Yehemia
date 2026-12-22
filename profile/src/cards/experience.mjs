// Row 3 (Left, 60%): Chronological Career Ledger (2-column date + role/highlights).
import { text, label, anim, box } from "../render/svg.mjs";
import { truncate } from "../render/fonts.mjs";
import { R } from "../render/theme.mjs";
import { indexHeader } from "../render/motifs.mjs";
import { W, fmtYM } from "./kit.mjs";

export const ROW_H = 468; // shared with education.mjs (w40)
const MAX = 3;

export function tiles({ profile, stats }) {
  const lead = profile.current || profile.experience[0];
  return [
    {
      key: "experience",
      slot: "w60",
      group: "career",
      href: profile.linkedin?.experience || profile.website,
      alt: `Experience: ${lead.role} at ${lead.company}`,
      draw: (t) => draw(profile, t, stats.recent.days.at(-1)?.date),
    },
  ];
}

const months = (ym) => Number(ym.slice(0, 4)) * 12 + Number(ym.slice(5, 7));

function draw(profile, t, asOf = "2026-01") {
  const w = W.w60, h = ROW_H, P = R.pad;
  const iw = w - P * 2;
  const first = Math.min(...profile.experience.map((e) => months(e.start)));
  const yrs = Math.max(1, Math.floor((months(asOf) - first) / 12));

  let b = anim(
    indexHeader(P, P + 10, iw, "02", "EXPERIENCE", `${yrs}+ YRS · LINKEDIN ↗`, {
      accent: t.accent,
      text: t.ruleStrong,
      muted: t.muted,
      rule: t.rule,
    }),
    "fade"
  );

  const items = profile.experience.slice(0, MAX);
  const dateColW = 112;
  const divX = P + dateColW;
  const contentX = divX + 18;
  const contentW = w - P - contentX;

  const startY = P + 40;
  const availH = h - P - startY;
  const rowH = availH / items.length;

  // Vertical ledger spine between date column and content column
  b += `<line x1="${divX}" y1="${startY}" x2="${divX}" y2="${h - P}" stroke="${t.rule}" stroke-width="1"/>`;

  items.forEach((e, i) => {
    const ry = startY + i * rowH;
    const isCur = !e.end;

    if (i > 0) {
      b += `<line x1="${P}" y1="${ry}" x2="${w - P}" y2="${ry}" stroke="${t.rule}" stroke-width="1"/>`;
    }

    // Left column: sharp status marker + stacked mono dates
    let left = box(0, 14, 6, 6, { r: 1, fill: isCur ? t.coral : "none", stroke: isCur ? t.coral : t.faint });
    left += label(14, 20, fmtYM(e.start), { fill: isCur ? t.accent : t.muted, size: 9.5 });
    left += label(14, 35, `TO ${fmtYM(e.end)}`, { fill: isCur ? t.text : t.faint, size: 9 });
    b += anim(left, "fade", P, ry);

    // Right column: Role, Company, and up to 2 crisp highlights
    let right = text(0, 24, truncate(e.role, "displaySemi", 18, contentW), { f: "displaySemi", size: 18, fill: t.text });
    right += text(0, 44, truncate(e.company, "semibold", 12, contentW), { f: "semibold", size: 12, fill: t.muted });
    (e.highlights || []).slice(0, 2).forEach((hl, j) => {
      const hy = 68 + j * 21;
      right += `<line x1="0" y1="${hy - 4}" x2="6" y2="${hy - 4}" stroke="${t.accent}" stroke-width="1.2"/>`;
      right += text(12, hy, truncate(hl, "regular", 12.5, contentW - 12), { size: 12.5, fill: t.muted });
    });
    b += anim(right, "rise", contentX, ry);
  });

  const lead = profile.current || profile.experience[0];
  return { w, h, body: b, bg: t.surface, stroke: t.rule, title: `Experience: ${lead.role} at ${lead.company}` };
}
