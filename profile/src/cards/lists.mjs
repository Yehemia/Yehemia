// Clickable lists: one SVG per item so the README can wrap each in <a href>.
// Projects (hand-picked + recently pushed public repos in one grid), socials, plus a "more" link pill.
import { readFileSync } from "node:fs";
import { text, label, anim, sq, shapes, deco, fmt } from "../render/svg.mjs";
import { truncate, width, wrap } from "../render/fonts.mjs";
import { GROUP, accentText, CYCLE, PAL, R } from "../render/theme.mjs";
import { W, arrow, star, icon } from "./kit.mjs";

const SOCIAL = JSON.parse(readFileSync(new URL("../../assets/icons/socials.json", import.meta.url), "utf8"));
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const host = (u) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");

// Section header: big display title + small mono note, one accent shape. Not linked unless href.
export function header(key, title, note, group, href) {
  return {
    key: `h-${key}`, slot: "full", href, alt: title, header: true,
    draw: (t) => {
      const w = W.full, h = 84, P = R.pad + 12;
      let b = anim(text(P + 30, 52, title, { f: "display", size: 30, fill: t.text }), "rise");
      if (note) b += anim(text(w - P, 50, note, { f: "mono", size: 11.5, fill: t.faint, anchor: "end" }), "fade");
      b += anim(shapes.sparkle(P + 10, 42, 11, GROUP[group].shape), "spin");
      return { w, h, body: b, bg: t.surface, stroke: t.stroke, title };
    },
  };
}

function projectTile(p, i, live, t) {
  const w = W.third, h = 236, P = R.pad;
  const color = CYCLE[i % CYCLE.length];
  const darkInk = [PAL.lime, PAL.pink, PAL.orange, PAL.teal].includes(color);
  let b = anim(sq(10, 10, w - 20, 92, { r: R.card - 10, fill: color }), "fade");
  const bigInitial = p.name.replace(/[^A-Za-z0-9]/g, "")[0]?.toUpperCase() || "#";
  const deco_ = [
    shapes.circle(w - 40, 30, 46, PAL.paper, 0.22), shapes.rings(w - 30, 100, 30, darkInk ? PAL.ink : PAL.paper, 3, 12, 1.4, 0.3),
    shapes.squiggle(w - 140, 82, 110, 6, darkInk ? PAL.ink : PAL.paper, 4, 3, 0.35), shapes.dots(w - 120, 28, 6, 3, 12, darkInk ? PAL.ink : PAL.paper, 1.8, 0.35),
  ][i % 4];
  b += `<g clip-path="url(#band${i})"><clipPath id="band${i}"><path d="${sq(10, 10, w - 20, 92, { r: R.card - 10 }).match(/d="([^"]+)"/)[1]}"/></clipPath>${deco(deco_, "pop", 0.2)}</g>`;
  b += anim(text(28, 88, bigInitial, { f: "display", size: 64, fill: darkInk ? PAL.ink : PAL.paper }), "rise");
  b += anim(arrow(w - 10 - 14 - 28, 24, { fill: darkInk ? PAL.ink : PAL.paper, color: darkInk ? color : PAL.ink }), "pop");

  b += anim(text(P + 2, 136, truncate(p.name, "display", 20, w - P * 2), { f: "display", size: 20, fill: t.text }), "rise");
  wrap(p.description, "regular", 12.5, w - P * 2 - 4, 2).forEach((l, j) => (b += anim(text(P + 2, 160 + j * 18, l, { size: 12.5, fill: t.muted }), "rise")));
  let mx = P + 2, my = h - P - 2;
  let meta = "";
  if (live?.stars > 0) {
    meta += star(mx, my - 10, t.muted);
    meta += text(mx + 15, my, fmt(live.stars), { f: "mono", size: 10.5, fill: t.muted });
    mx += 15 + width(fmt(live.stars), "mono", 10.5) + 12;
  }
  // stack items that fit whole before the "Live" pill (never cut mid-word)
  const items = p.stack?.length ? p.stack : live?.language ? [live.language] : [];
  if (items.length) {
    const room = w - P - mx - (p.url ? 46 + 12 : 0);
    const shown = [];
    for (const it of items) {
      if (shown.length === 3 || width([...shown, it].join(" · "), "mono", 10.5) > room) break;
      shown.push(it);
    }
    const line = shown.length ? shown.join(" · ") : truncate(items[0], "mono", 10.5, room);
    meta += text(mx, my, line, { f: "mono", size: 10.5, fill: t.faint });
  }
  if (p.url) meta += sq(w - P - 46, my - 13, 46, 18, { r: "pill", fill: GROUP.projects.shape }) + label(w - P - 23, my - 0.5, "Live", { fill: PAL.ink, size: 9, anchor: "middle" });
  b += anim(meta, "fade");
  return { w, h, body: b, bg: t.surface, stroke: t.stroke, title: `${p.name}: ${p.description}` };
}

// Social pill tile: icon + label + handle.
function socialTile(s, t) {
  const w = W.quarter, h = 72, D = 40, I = (h - D) / 2;
  const d = SOCIAL[s.icon];
  let b = anim(sq(I, I, D, D, { r: D / 2, fill: t.text }) + (d ? icon(d, I + 8, I + 8, 24, t.surface) : ""), "pop");
  b += anim(text(I + D + 12, h / 2 - 2, s.label, { f: "display", size: 16, fill: t.text }), "rise");
  b += anim(text(I + D + 12, h / 2 + 14, truncate(s.handle || host(s.url), "mono", 10, w - I * 2 - D - 16), { f: "mono", size: 10, fill: t.faint }), "fade");
  return { w, h, body: b, bg: t.surface, stroke: t.stroke, r: h / 2, title: s.label };
}

// Linked "more" pill (centered text + arrow), e.g. "Full experience on LinkedIn".
export function morePill(key, str, href, slot = "full", group = "more") {
  return {
    key: `more-${key}`, slot, href, alt: str, group: "more",
    draw: (t) => {
      const w = W[slot], h = 56;
      const acc = accentText(group, t);
      const tw = width(str, "semibold", 14);
      const x = (w - tw - 34) / 2;
      let b = anim(text(x, 34, str, { f: "semibold", size: 14, fill: t.text }), "rise");
      b += anim(arrow(x + tw + 10, 16, { fill: acc, color: t.surface, s: 24 }), "pop");
      return { w, h, body: b, bg: t.surface, stroke: t.stroke, r: h / 2, title: str };
    },
  };
}

// Featured projects first, then recently pushed public repos fill the grid up to `total` (multiple of 3 looks best).
export function projectList({ profile, stats }) {
  const total = profile.projects_auto?.total ?? 6;
  const featured = profile.projects.map((p) => ({ ...p, live: p.repo ? stats.projects?.[p.repo] : null, href: p.url || (p.repo ? `https://github.com/${p.repo}` : profile.website) }));
  const auto = profile.projects_auto?.enabled
    ? (stats.recentRepos || []).map((r) => ({
        name: r.name,
        description: r.description || "Public repository on GitHub.",
        stack: r.language ? [r.language] : [],
        url: r.homepage || null,
        live: { stars: r.stars, language: r.language },
        href: r.homepage || r.url,
      }))
    : [];
  return [...featured, ...auto].slice(0, Math.max(total, featured.length));
}

export function tiles(ctx) {
  const { profile } = ctx;
  const out = [];

  const projects = projectList(ctx);
  out.push(header("projects", "Projects", `${projects.length} picks · click a card to open it`, "projects", `https://github.com/${profile.handle}?tab=repositories`));
  projects.forEach((p, i) => {
    out.push({ key: `project-${slug(p.name)}`, slot: "third", group: "projects", href: p.href, alt: `${p.name}: ${p.description}`, draw: (t) => projectTile(p, i, p.live, t) });
  });

  const li = profile.socials.find((s) => s.icon === "linkedin")?.url;
  const exp = profile.linkedin?.experience || li;
  if (exp) out.push(morePill("experience", "Full experience on LinkedIn", exp, "full", "experience"));

  out.push(header("connect", "Connect", "say hi anywhere", "connect"));
  profile.socials.forEach((s) => out.push({ key: `social-${s.icon}`, slot: "quarter", group: "socials", href: s.url, alt: s.label, draw: (t) => socialTile(s, t) }));
  out.push({ key: "social-email", slot: "quarter", group: "socials", href: `mailto:${profile.email}`, alt: "Email", draw: (t) => socialTile({ label: "Email", icon: "email", handle: profile.email }, t) });
  return out;
}
