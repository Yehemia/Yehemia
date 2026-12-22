import { text, label, anim, sq, shapes, deco } from "../render/svg.mjs";
import { truncate } from "../render/fonts.mjs";
import { GROUP, accentText, R } from "../render/theme.mjs";
import { W, fmtDate } from "./kit.mjs";

// "Now": up to three single-line facts. Neutral surface, one accent band.
export function tiles(ctx) {
  return [{ key: "now", slot: "full", href: ctx.profile.website, alt: "What I'm doing now", draw: (t) => draw(ctx, t) }];
}

function draw({ profile, stats }, t) {
  const h = 176, w = W.full, P = R.pad + 12;
  const acc = accentText("now", t);
  let b = anim(label(P + 22, P + 14, "Now", { fill: acc }), "rise");
  b += anim(text(P + 22 + 44, P + 14, "currently", { f: "display", size: 15, fill: t.muted }), "rise");

  const repo = stats.latestRepo;
  const rows = [
    profile.now && ["Focus", profile.now],
    profile.studying && ["Away from keys", profile.studying],
    repo && ["Latest push", `${repo.name}${repo.description ? `: ${repo.description}` : ""}`, fmtDate(repo.pushedAt)],
  ].filter(Boolean);
  rows.forEach(([k, v, d], i) => {
    const y = P + 50 + i * 34;
    const dw = d ? 110 : 0;
    let c = label(0, 0, k, { fill: t.faint, size: 10 });
    c += text(140, 0, truncate(v, "semibold", 15, w - P * 2 - 22 - 140 - dw), { f: "semibold", size: 15, fill: t.text });
    if (d) c += text(w - P * 2 - 22, 0, d, { f: "mono", size: 11, fill: t.faint, anchor: "end" });
    b += anim(c, "rise", P + 22, y);
  });

  b += anim(sq(P, P, 6, h - P * 2, { r: "pill", fill: GROUP.now.shape }), "grow");
  const decor = deco(shapes.rings(w + 10, -10, 40, GROUP.now.shape, 4, 16, 1.5, 0.5), "spin", 0.3);
  return { w, h, body: b, decor, bg: t.surface, stroke: t.stroke, title: "Now: current focus and latest push" };
}
