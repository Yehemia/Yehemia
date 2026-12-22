// Clickable lists: one SVG per item so the README can wrap each in <a href>.
// Row 4: Minimal section rule + wide 2-column (50%) project specimen cards.
// Row 6A: Sharp 4-column (25%) Connect index strip (Email highlighted on Soft Yellow).
import { readFileSync } from "node:fs";
import { text, label, anim, box, tag, fmt } from "../render/svg.mjs";
import { fit, truncate, width, wrap } from "../render/fonts.mjs";
import { PAL, R } from "../render/theme.mjs";
import { doubleRule, rulerTicks } from "../render/motifs.mjs";
import { W, extArrow, star, icon } from "./kit.mjs";

const SOCIAL = JSON.parse(readFileSync(new URL("../../assets/icons/socials.json", import.meta.url), "utf8"));
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
const host = (u) => u.replace(/^https?:\/\//, "").replace(/\/$/, "");
const ACCENTS = [PAL.coral, PAL.yellow, PAL.slate];

// Slim transparent editorial section rule (replaces chunky boxed header cards).
export function sectionRule(key, num, title, note, href) {
  return {
    key: `h-${key}`,
    slot: "full",
    href,
    alt: title,
    header: true,
    draw: (t) => {
      const w = W.full, h = 44, P = 4;
      let b = anim(label(P, 20, num, { fill: t.accent, size: 10.5 }), "fade");
      b += anim(label(P + 26, 20, `/ ${title}`, { fill: t.text, size: 11 }), "fade");
      if (note) b += anim(label(w - P, 20, note, { fill: t.faint, size: 9.5, anchor: "end" }), "fade");
      b += doubleRule(P, 30, w - P * 2, { primary: t.ruleStrong, secondary: t.rule, delay: 0.1 });
      return { w, h, body: b, bg: "none", r: 0, title };
    },
  };
}

// Wide 2-column (50%) Swiss editorial project specimen card.
function projectTile(p, i, live, t) {
  const w = W.half, h = 248, P = R.pad;
  const iw = w - P * 2;
  const num = String(i + 1).padStart(2, "0");
  const swatch = ACCENTS[i % ACCENTS.length];

  let b = "";
  // Top specification header: numbered index + color square + live/repo tag + arrow
  b += anim(box(P, P + 1, 8, 8, { r: 1, fill: swatch }) + label(P + 16, P + 9, `SPECIMEN ${num}`, { fill: t.muted, size: 9.5 }), "fade");

  let rx = w - P;
  // Crisp corner arrow
  b += anim(extArrow(rx - 22, P - 5, { fill: t.panel, stroke: t.rule, color: t.text, s: 22 }), "fade");
  rx -= 28;

  // LIVE or REPO sharp status tag
  const badge = p.url
    ? tag(0, 0, "LIVE", { fill: PAL.coral, color: PAL.ink, size: 8.5, h: 20, padX: 7 })
    : tag(0, 0, "REPO", { fill: t.panel, stroke: t.rule, color: t.muted, size: 8.5, h: 20, padX: 7 });
  b += anim(`<g transform="translate(${rx - badge.w} ${P - 4})">${badge.markup}</g>`, "fade");
  rx -= badge.w + 10;

  if (live?.stars > 0) {
    const st = fmt(live.stars);
    const sw = 14 + width(st, "mono", 10);
    b += anim(star(rx - sw, P, t.muted, 10) + text(rx, P + 9, st, { f: "mono", size: 10, fill: t.muted, anchor: "end" }), "fade");
  }

  // Structural hairline under header
  b += `<line x1="${P}" y1="${P + 24}" x2="${w - P}" y2="${P + 24}" stroke="${t.rule}" stroke-width="1"/>`;

  // Editorial serif title (fits full titles cleanly at 390px width)
  const titleSize = fit(p.name, "display", 25, iw, 17);
  b += anim(text(P, P + 58, truncate(p.name, "display", titleSize, iw), { f: "display", size: titleSize, fill: t.text }), "rise");

  // 3-line readable description
  wrap(p.description, "regular", 13, iw, 3).forEach((line, j) => {
    b += anim(text(P, P + 84 + j * 19, line, { size: 13, fill: t.muted }), "rise");
  });

  // Bottom stack spec bar (up to 5 crisp 2px-radius chips, never clipped mid-word)
  const barY = h - P - 36;
  b += `<line x1="${P}" y1="${barY}" x2="${w - P}" y2="${barY}" stroke="${t.rule}" stroke-width="1"/>`;
  const rawStack = p.stack?.length ? p.stack : live?.language ? [live.language] : [];
  let cx = P, count = 0;
  let chips = "";
  for (const item of rawStack) {
    if (count >= 5) break;
    const short = String(item).replace(/\s+v?\d+(\.\d+)?$/i, ""); // keep tags crisp without trailing version numbers
    const chip = tag(0, 0, short, { fill: t.panel, stroke: t.rule, color: t.muted, size: 9, h: 22, upper: false, padX: 8 });
    if (cx + chip.w > w - P) {
      if (count === 0) {
        const fallback = tag(0, 0, truncate(short, "mono", 9, iw - 18), { fill: t.panel, stroke: t.rule, color: t.muted, size: 9, h: 22, upper: false, padX: 8 });
        chips += `<g transform="translate(${cx} ${barY + 12})">${fallback.markup}</g>`;
      }
      break;
    }
    chips += `<g transform="translate(${cx} ${barY + 12})">${chip.markup}</g>`;
    cx += chip.w + 6;
    count++;
  }
  b += anim(chips, "fade");

  const decor = rulerTicks(w - P - 72, barY, 72, { step: 8, majorEvery: 3, hMinor: 2.5, hMajor: 5, color: t.faint, opacity: 0.3, flip: true });
  return { w, h, body: b, decor, bg: t.surface, stroke: t.rule, title: `${p.name}: ${p.description}` };
}

// Sharp rectangular 25% Connect index card (Email card highlighted on Soft Yellow).
function socialTile(s, i, t, primary = false) {
  const w = W.quarter, h = 78, P = 16;
  const num = String(i + 1).padStart(2, "0");
  const d = SOCIAL[s.icon];

  const bg = primary ? PAL.yellow : t.surface;
  const stroke = primary ? "#DEC278" : t.rule;
  const fg = primary ? PAL.ink : t.text;
  const sub = primary ? "#4A3E18" : t.faint;
  const idxColor = primary ? PAL.ink : t.accent;
  const iconBg = primary ? PAL.ink : t.panel;
  const iconFg = primary ? PAL.yellow : t.text;
  const iconStroke = primary ? PAL.ink : t.rule;

  let b = anim(label(P, P + 5, num, { fill: idxColor, size: 9 }), "fade");

  const rowY = 34;
  b += anim(
    box(P, rowY, 28, 28, { r: R.chip, fill: iconBg, stroke: iconStroke }) +
      (d ? icon(d, P + 6, rowY + 6, 16, iconFg) : ""),
    "pop"
  );
  b += anim(text(P + 38, rowY + 11, s.label, { f: "semibold", size: 13.5, fill: fg }), "rise");
  b += anim(text(P + 38, rowY + 26, truncate(s.handle || host(s.url), "mono", 9.5, w - P * 2 - 38), { f: "mono", size: 9.5, fill: sub }), "fade");

  return { w, h, body: b, bg, stroke, r: R.frame, title: s.label };
}

// Featured projects first, then recently pushed public repos fill up to `total` (even count pairs cleanly in 2-col grid).
export function projectList({ profile, stats }) {
  const total = profile.projects_auto?.total ?? 6;
  const featured = profile.projects.map((p) => ({
    ...p,
    live: p.repo ? stats.projects?.[p.repo] : null,
    href: p.url || (p.repo ? `https://github.com/${p.repo}` : profile.website),
  }));
  const auto = profile.projects_auto?.enabled
    ? (stats.recentRepos || []).map((r) => {
        const liveUrl = /^https?:\/\//i.test(r.homepage || "") ? r.homepage : null;
        return {
          name: r.name,
          description: r.description || "Public repository on GitHub.",
          stack: r.language ? [r.language] : [],
          url: liveUrl,
          live: { stars: r.stars, language: r.language },
          href: liveUrl || r.url,
        };
      })
    : [];
  return [...featured, ...auto].slice(0, Math.max(total, featured.length));
}

export function tiles(ctx) {
  const { profile } = ctx;
  const out = [];

  const projects = projectList(ctx);
  out.push(
    sectionRule(
      "projects",
      "04",
      "SELECTED WORK",
      `${projects.length} SPECIMENS · CLICK TO OPEN`,
      `https://github.com/${profile.handle}?tab=repositories`
    )
  );
  projects.forEach((p, i) => {
    out.push({
      key: `project-${slug(p.name)}`,
      slot: "half",
      group: "projects",
      href: p.href,
      alt: `${p.name}: ${p.description}`,
      draw: (t) => projectTile(p, i, p.live, t),
    });
  });

  const allSocials = [
    ...profile.socials.map((s) => ({ ...s, primary: false })),
    { label: "Email", icon: "email", handle: profile.email, url: `mailto:${profile.email}`, primary: true },
  ];
  allSocials.forEach((s, i) => {
    out.push({
      key: `social-${s.icon}`,
      slot: "quarter",
      group: "socials",
      href: s.url,
      alt: s.label,
      draw: (t) => socialTile(s, i, t, s.primary),
    });
  });

  return out;
}
