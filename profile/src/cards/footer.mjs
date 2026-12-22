// Row 6B (Full, 100%): Compact Swiss Editorial Colophon (replaces oversized blob footer + duplicate CTA pills).
import { text, label, anim } from "../render/svg.mjs";
import { fit } from "../render/fonts.mjs";
import { LOUD, R } from "../render/theme.mjs";
import { doubleRule, rulerTicks, crosshair } from "../render/motifs.mjs";
import { W } from "./kit.mjs";

const C = LOUD.colophon;

export function tiles({ profile }) {
  return [
    {
      key: "footer",
      slot: "full",
      href: `mailto:${profile.email}`,
      alt: "Open for mobile, web and backend collaborations",
      draw: () => draw(profile),
    },
  ];
}

function draw(profile) {
  const w = W.full, h = 152, P = R.pad;
  const iw = w - P * 2;

  let b = "";
  b += anim(label(P, P + 8, "06", { fill: C.accent, size: 10 }) + label(P + 22, P + 8, "/ COLOPHON", { fill: C.faint, size: 10 }), "fade");
  b += anim(label(w - P, P + 8, "CREATOR OS EDITION · SALATIGA", { fill: C.faint, size: 9.5, anchor: "end" }), "fade");
  b += doubleRule(P, P + 18, iw, { primary: C.sub, secondary: C.rule, delay: 0.12 });

  const statement = "Open for mobile, web and backend collaborations.";
  const s = fit(statement, "displaySemi", 26, iw - 180, 18);
  b += anim(text(P, P + 66, statement, { f: "displaySemi", size: s, fill: C.fg }), "rise");

  const contact = `${profile.email}  ·  ${profile.website.replace(/^https?:\/\//, "")}`;
  b += anim(text(P, h - P + 2, contact, { f: "mono", size: 11.5, fill: C.accent }), "fade");
  b += anim(text(w - P, h - P + 2, "AUTO-UPDATED DAILY · GITHUB ACTIONS", { f: "mono", size: 9.5, fill: C.faint, anchor: "end" }), "fade");

  const decor =
    crosshair(w - P - 10, P + 56, 8, C.sub, 0.55) +
    rulerTicks(w - P - 160, P + 76, 160, { step: 8, majorEvery: 5, hMinor: 3, hMajor: 7, color: C.sub, opacity: 0.35 });

  return { w, h, body: b, decor, bg: C.bg, stroke: C.rule, title: statement };
}
