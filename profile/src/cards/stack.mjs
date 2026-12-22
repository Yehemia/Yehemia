// Row 5 (Full, 100%): Technical Toolkit — 3-row Swiss Specimen Matrix with hybrid icons (skillicons + custom).
import { text, label, anim, box, delayed } from "../render/svg.mjs";
import { R } from "../render/theme.mjs";
import { indexHeader } from "../render/motifs.mjs";
import { W } from "./kit.mjs";

const TITLES = { dev: "Build", infra: "Data & cloud", tools: "Daily tools" };

export function tiles({ profile, icons }) {
  const groups = Object.entries(profile.skillicons || {}).map(([k, v]) => [
    k,
    v.split(",").map((s) => s.trim()).filter((id) => icons[id]),
  ]);
  if (!groups.some(([, ids]) => ids.length)) return [];
  return [
    {
      key: "stack",
      slot: "full",
      alt: "Tech stack: " + groups.flatMap(([, ids]) => ids).join(", "),
      draw: (t) => draw(groups, icons, t),
    },
  ];
}

function draw(groups, icons, t) {
  const w = W.full, P = R.pad, iw = w - P * 2;
  const S = 34, G = 9, labelW = 144;
  const gridX = P + labelW + 16;
  const perRow = Math.floor((w - P - gridX + G) / (S + G));
  const total = groups.reduce((a, [, ids]) => a + ids.length, 0);

  let b = anim(
    indexHeader(P, P + 10, iw, "05", "TOOLKIT", `${total} TOOLS · HYBRID SET`, {
      accent: t.accent,
      text: t.ruleStrong,
      muted: t.muted,
      rule: t.rule,
    }),
    "fade"
  );

  const startY = P + 40;
  let y = startY, k = 0;

  // Pre-compute total height so we can draw the vertical spine cleanly behind rows
  const rowHeights = groups.map(([, ids]) => Math.max(1, Math.ceil(ids.length / perRow)) * (S + G) - G + 24);
  const totalRowsH = rowHeights.reduce((a, v) => a + v, 0);
  const h = startY + totalRowsH + P - 12;

  b += `<line x1="${P + labelW}" y1="${startY}" x2="${P + labelW}" y2="${h - P}" stroke="${t.rule}" stroke-width="1"/>`;

  groups.forEach(([g, ids], gi) => {
    if (gi > 0) {
      b += `<line x1="${P}" y1="${y - 12}" x2="${w - P}" y2="${y - 12}" stroke="${t.rule}" stroke-width="1"/>`;
    }
    const rowTitle = TITLES[g] || g;
    b += anim(
      label(0, 14, `0${gi + 1}`, { fill: t.accent, size: 9.5 }) +
        text(22, 14, rowTitle, { f: "semibold", size: 13, fill: t.text }) +
        label(22, 31, `${ids.length} ITEMS`, { fill: t.faint, size: 9 }),
      "fade",
      P,
      y + 4
    );

    ids.forEach((id, i) => {
      const ix = gridX + (i % perRow) * (S + G);
      const iy = y + Math.floor(i / perRow) * (S + G);
      const glyph = icons[id][t.name] || icons[id].light;
      const frame = box(ix - 2, iy - 2, S + 4, S + 4, { r: R.panel, fill: t.panel, stroke: t.rule });
      b += frame + `<g transform="translate(${ix} ${iy}) scale(${S / 256})">${delayed(glyph, "pop", 0.18 + k++ * 0.02)}</g>`;
    });

    y += rowHeights[gi];
  });

  return { w, h, body: b, bg: t.surface, stroke: t.rule, title: `Technical toolkit: ${total} tools` };
}
