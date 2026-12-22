// Row 3 (Right, 40%): Academic Folio — Education + Certifications (auto-switches when populated)
// or Numbered Teaching Courses with semester periods when certifications[] is empty.
import { text, label, anim, panel, tag, rollNumber } from "../render/svg.mjs";
import { truncate, width } from "../render/fonts.mjs";
import { PAL, R } from "../render/theme.mjs";
import { indexHeader } from "../render/motifs.mjs";
import { capCertifications } from "../stats/derive.mjs";
import { W } from "./kit.mjs";
import { ROW_H } from "./experience.mjs";

export function tiles({ profile }) {
  const certs = profile.certifications || [];
  const courses = profile.courses || [];
  const hasCerts = certs.length > 0;
  return [
    {
      key: "education",
      slot: "w40",
      group: "career",
      href: hasCerts ? profile.linkedin?.certifications || profile.website : profile.website,
      alt: hasCerts ? `Education and ${certs.length} certifications` : `Education and ${courses.length} courses taught`,
      draw: (t) => draw(profile, t),
    },
  ];
}

function draw(profile, t) {
  const w = W.w40, h = ROW_H, P = R.pad;
  const iw = w - P * 2;

  let b = anim(
    indexHeader(P, P + 10, iw, "03", "ACADEMIC", "UKSW", {
      accent: t.accent,
      text: t.ruleStrong,
      muted: t.muted,
      rule: t.rule,
    }),
    "fade"
  );

  // Education module
  let y = P + 38;
  profile.education.slice(0, 1).forEach((e) => {
    const bh = 74;
    let c = panel(0, 0, iw, bh, t);
    c += label(14, 20, "DEGREE", { fill: t.faint, size: 8.5 });
    if (e.year) {
      const yr = tag(0, 0, e.year, { fill: PAL.yellow, color: PAL.ink, size: 8.5, h: 18, padX: 7 });
      c += `<g transform="translate(${iw - yr.w - 12} 10)">${yr.markup}</g>`;
    }
    c += text(14, 42, truncate(e.degree, "displaySemi", 16, iw - 28), { f: "displaySemi", size: 16, fill: t.text });
    c += text(14, 60, truncate(e.school, "regular", 11.5, iw - 28), { size: 11.5, fill: t.muted });
    b += anim(c, "rise", P, y);
    y += bh + 22;
  });

  const certs = profile.certifications || [];
  if (certs.length > 0) {
    // Certifications mode: activates automatically whenever profile.certifications[] has items
    const { shown } = capCertifications(certs, 2, 6);
    b += anim(label(P, y + 10, "CERTIFICATIONS", { fill: t.muted, size: 9.5 }), "fade");
    b += anim(rollNumber(w - P, y + 20, String(certs.length).padStart(2, "0"), { size: 34, fill: t.accent, anchor: "end", delay: 0.3 }), "rise");
    y += 30;
    b += `<line x1="${P}" y1="${y}" x2="${w - P}" y2="${y}" stroke="${t.ruleStrong}" stroke-width="1"/>`;
    y += 8;

    const stepH = (h - P - y) / shown.length;
    shown.forEach((c, i) => {
      const cy = y + i * stepH;
      if (i > 0) b += `<line x1="${P}" y1="${cy}" x2="${w - P}" y2="${cy}" stroke="${t.rule}" stroke-width="1"/>`;
      const meta = truncate([c.issuer, c.year].filter(Boolean).join(" · "), "mono", 9, 110);
      const mw = width(meta, "mono", 9) + 10;
      let m = label(0, 19, `0${i + 1}`, { fill: t.accent, size: 9 });
      m += text(24, 19, truncate(c.name, "semibold", 11.5, iw - 24 - mw), { f: "semibold", size: 11.5, fill: t.text });
      if (meta) m += text(iw, 19, meta, { f: "mono", size: 9, fill: t.faint, anchor: "end" });
      b += anim(m, "rise", P, cy);
    });
    return { w, h, body: b, bg: t.surface, stroke: t.rule, title: `Education and ${certs.length} certifications` };
  }

  // Courses taught mode (shown when certifications[] is empty)
  const courses = profile.courses || [];
  if (courses.length) {
    b += anim(label(P, y + 10, "COURSES TAUGHT", { fill: t.muted, size: 9.5 }), "fade");
    b += anim(rollNumber(w - P, y + 20, `0${courses.length}`, { size: 34, fill: t.accent, anchor: "end", delay: 0.3 }), "rise");
    y += 30;
    b += `<line x1="${P}" y1="${y}" x2="${w - P}" y2="${y}" stroke="${t.ruleStrong}" stroke-width="1"/>`;
    y += 10;

    const shown = courses.slice(0, 4);
    const stepH = (h - P - y) / shown.length;
    shown.forEach((c, i) => {
      const cy = y + i * stepH;
      if (i > 0) b += `<line x1="${P}" y1="${cy}" x2="${w - P}" y2="${cy}" stroke="${t.rule}" stroke-width="1"/>`;
      const perW = c.period ? width(c.period, "mono", 8.5) + 8 : 0;
      let m = label(0, 20, `0${i + 1}`, { fill: t.accent, size: 9.5 });
      m += text(24, 20, truncate(c.name, "semibold", 11.5, iw - 24 - perW), { f: "semibold", size: 11.5, fill: t.text });
      if (c.period) m += text(iw, 19.5, c.period, { f: "mono", size: 8.5, fill: t.faint, anchor: "end" });
      if (c.topic) m += text(24, 38, truncate(c.topic, "regular", 10.5, iw - 24), { size: 10.5, fill: t.muted });
      b += anim(m, "rise", P, cy);
    });
  }

  return { w, h, body: b, bg: t.surface, stroke: t.rule, title: `Education and ${courses.length} courses taught` };
}
