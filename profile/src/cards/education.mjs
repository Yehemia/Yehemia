import { text, label, anim, tile, shapes, deco, rollNumber } from "../render/svg.mjs";
import { truncate } from "../render/fonts.mjs";
import { GROUP, accentText, R } from "../render/theme.mjs";
import { W } from "./kit.mjs";
import { ROW_H } from "./experience.mjs";

export function tiles({ profile }) {
  return [{ key: "education", slot: "half", group: "career", href: profile.linkedin?.experience || profile.website, alt: `Education and ${profile.courses?.length || 0} courses taught`, draw: (t) => draw(profile, t) }];
}

function draw(profile, t) {
  const w = W.half, h = ROW_H, P = R.pad + 8;
  const acc = accentText("education", t);
  let b = anim(label(P, P + 14, "Education", { fill: t.muted }), "rise");
  let y = P + 30;
  const tw = w - R.pad * 2;
  profile.education.slice(0, 2).forEach((e) => {
    let c = tile(0, 0, tw, 62, t);
    c += text(16, 26, truncate(e.school, "semibold", 14, tw - 110), { f: "semibold", size: 14, fill: t.text });
    if (e.year) c += text(tw - 16, 26, e.year, { f: "mono", size: 10.5, fill: t.faint, anchor: "end" });
    c += text(16, 46, truncate(e.degree, "regular", 12, tw - 32), { f: "regular", size: 12, fill: t.muted });
    b += anim(c, "rise", R.pad, y);
    y += 62 + 10;
  });

  // courses taught: the count is the card's single accent
  const courses = profile.courses || [];
  if (courses.length) {
    y += 18;
    b += anim(label(P, y + 12, "Courses taught", { fill: t.muted }), "rise");
    b += anim(rollNumber(w - P, y + 30, String(courses.length), { size: 52, fill: acc, anchor: "end", delay: 0.4 }), "rise");
    y += 46;
    courses.slice(0, 5).forEach((c) => {
      let m = `<circle cx="4" cy="-4" r="2.5" fill="${GROUP.education.shape}"/>`;
      m += text(16, 0, truncate(c.name, "semibold", 12.5, tw - 24), { f: "semibold", size: 12.5, fill: t.text });
      if (c.topic) m += text(16, 17, truncate(c.topic, "regular", 11.5, tw - 24), { size: 11.5, fill: t.muted });
      b += anim(m, "rise", P, y);
      y += 40;
    });
  }

  const decor = deco(shapes.rings(w + 6, -6, 34, GROUP.education.shape, 3, 12, 1.4, 0.7), "spin", 0.35);
  return { w, h, body: b, decor, bg: t.surface, stroke: t.stroke, title: `Education and ${courses.length} courses taught` };
}
