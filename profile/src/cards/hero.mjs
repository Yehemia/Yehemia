// Row 1: Asymmetric 65% / 35% Editorial Cover Spread (Masthead + Field Dossier).
import { text, label, anim, box } from "../render/svg.mjs";
import { width, fit, truncate, wrap } from "../render/fonts.mjs";
import { LOUD, PAL, R } from "../render/theme.mjs";
import { doubleRule, rulerTicks, crosshair, cornerMarks, compassEmblem } from "../render/motifs.mjs";
import { W, fmtDate, extArrow } from "./kit.mjs";

export const ROW_H = 384;

export function tiles({ profile, stats }) {
  const repoHref = stats.latestRepo?.url || `https://github.com/${profile.handle}`;
  return [
    {
      key: "hero-masthead",
      slot: "w65",
      group: "hero",
      href: profile.website,
      alt: `${profile.name}, ${profile.headline}`,
      draw: () => drawMasthead(profile),
    },
    {
      key: "hero-dossier",
      slot: "w35",
      group: "hero",
      href: repoHref,
      alt: `Current focus: ${profile.now}`,
      draw: () => drawDossier(profile, stats),
    },
  ];
}

function drawMasthead(profile) {
  const C = LOUD.masthead;
  const w = W.w65, h = ROW_H, P = 28;
  const iw = w - P * 2;
  let b = "";

  // Top editorial metadata strip + double rule
  b += anim(label(P, P + 4, `DOSSIER · @${profile.handle}`, { fill: C.accent, size: 10 }), "fade");
  b += anim(label(w - P, P + 4, "07°19'S 110°30'E · SALATIGA", { fill: C.faint, size: 9.5, anchor: "end" }), "fade");
  b += doubleRule(P, P + 14, iw, { primary: C.ruleStrong, secondary: C.rule, delay: 0.1 });

  // Two-line editorial display serif name
  const [first, ...rest] = profile.name.split(" ");
  const second = rest.join(" ");
  const size = Math.min(fit(first, "display", 68, iw - 24), fit(second || first, "display", 68, iw - 24));
  const y1 = P + 34 + size * 0.85;
  const y2 = y1 + size * 0.94;
  b += anim(text(P - 2, y1, first, { f: "display", size, fill: C.fg }), "rise");
  if (second) {
    b += anim(text(P - 2, y2, second, { f: "display", size, fill: C.accent }), "rise");
  }

  // Headline + tagline
  let y = y2 + 40;
  b += anim(text(P, y, profile.headline, { f: "displaySemi", size: 20, fill: C.fg }), "rise");
  y += 24;
  wrap(profile.tagline, "regular", 13.5, iw - 12, 2).forEach((line, i) => {
    b += anim(text(P, y + i * 19, line, { size: 13.5, fill: C.sub }), "rise");
  });

  // Bottom ledger rule: current role + contact on left, crisp status indicator on right
  const footY = h - 72;
  b += `<line x1="${P}" y1="${footY}" x2="${w - P}" y2="${footY}" stroke="${C.rule}" stroke-width="1"/>`;
  const cur = profile.current || (profile.experience || []).find((e) => !e.end);
  const edu = profile.education?.[0];
  const shortSchool = edu?.school?.match(/\(([^)]+)\)/)?.[1] || edu?.school;
  const roleStr = cur
    ? `${cur.role} · ${cur.company.replace(/\s*\(.*\)$/, "")}`
    : edu
      ? `${edu.degree} · ${shortSchool} · Salatiga`
      : profile.location;
  b += anim(text(P, footY + 24, truncate(roleStr, "semibold", 12.5, iw - 190), { f: "semibold", size: 12.5, fill: C.fg }), "fade");
  const contact = `${profile.website.replace(/^https?:\/\//, "")}  ·  ${profile.email}`;
  b += anim(text(P, footY + 44, truncate(contact, "mono", 10.5, iw - 190), { f: "mono", size: 10.5, fill: C.faint }), "fade");

  // Static Coral status marker inside a sharp editorial frame (no pulsing loop)
  const avText = String(profile.availability).toUpperCase();
  const avW = Math.ceil(width(avText, "mono", 9.5) + 32);
  const avX = w - P - avW, avY = footY + 18;
  const avMarkup =
    box(0, 0, avW, 28, { r: R.chip, fill: C.panel, stroke: C.ruleStrong }) +
    box(10, 11, 6, 6, { r: 1, fill: C.coral }) +
    label(22, 17.5, avText, { fill: C.fg, size: 9.5 });
  b += anim(avMarkup, "fade", avX, avY);

  const decor =
    cornerMarks(w, h, 10, 6, C.ruleStrong, 0.55) +
    crosshair(w - P - 14, P + 56, 9, PAL.slate, 0.85);

  return { w, h, body: b, decor, bg: C.bg, stroke: C.rule, title: `${profile.name}, ${profile.headline}` };
}

function drawDossier(profile, stats) {
  const C = LOUD.dossier;
  const w = W.w35, h = ROW_H, P = 22;
  const iw = w - P * 2;
  let b = "";

  // Top index strip
  b += anim(label(P, P + 10, "FIELD LOG", { fill: C.fg, size: 10 }), "fade");
  b += anim(label(w - P, P + 10, "INDEX 00", { fill: C.faint, size: 9.5, anchor: "end" }), "fade");
  b += doubleRule(P, P + 20, iw, { primary: C.fg, secondary: C.rule, delay: 0.14 });

  // Original Swiss geometric compass + elevation ridge emblem
  const emblemY = 128;
  b += anim(compassEmblem(w / 2, emblemY, 54, { ink: PAL.ink, slate: C.slate, coral: C.accent, paper: PAL.paper }), "fade");

  // Mid ruler divider
  const midY = 208;
  b += rulerTicks(P, midY, iw, { step: 8, majorEvery: 5, hMinor: 3, hMajor: 6, color: C.fg, opacity: 0.35 });

  // "NOW" briefing rows (merges the old standalone `now` card cleanly)
  const repo = stats.latestRepo;
  let y = midY + 26;
  b += anim(label(P, y, "FOCUS", { fill: C.faint, size: 9 }), "fade");
  wrap(profile.now, "semibold", 12, iw, 2).forEach((l, i) => {
    b += anim(text(P, y + 16 + i * 16, l, { f: "semibold", size: 12, fill: C.fg }), "rise");
  });

  y += 58;
  b += `<line x1="${P}" y1="${y - 12}" x2="${w - P}" y2="${y - 12}" stroke="${C.rule}" stroke-width="1"/>`;
  b += anim(label(P, y, "OFF-DUTY", { fill: C.faint, size: 9 }), "fade");
  wrap(profile.studying || profile.location, "regular", 11.5, iw, 2).forEach((l, i) => {
    b += anim(text(P, y + 15 + i * 15, l, { size: 11.5, fill: C.sub }), "rise");
  });

  if (repo) {
    y += 54;
    b += `<line x1="${P}" y1="${y - 11}" x2="${w - P}" y2="${y - 11}" stroke="${C.rule}" stroke-width="1"/>`;
    b += anim(label(P, y, "LATEST PUSH", { fill: C.faint, size: 9 }), "fade");
    b += anim(text(w - P, y, fmtDate(repo.pushedAt), { f: "mono", size: 9, fill: C.faint, anchor: "end" }), "fade");
    b += anim(text(P, y + 15, truncate(repo.name, "semibold", 12, iw - 24), { f: "semibold", size: 12, fill: C.fg }), "rise");
    b += anim(extArrow(w - P - 18, y + 3, { color: C.fg, s: 16 }), "fade");
  } else {
    // Footer coordinate note when no public repo push is cached yet
    b += anim(label(P, h - P + 2, `GITHUB.COM/${profile.handle}`, { fill: C.faint, size: 9 }), "fade");
    b += anim(extArrow(w - P - 18, h - P - 12, { color: C.fg, s: 16 }), "fade");
  }

  return { w, h, body: b, bg: C.bg, stroke: C.rule, title: `Field log: ${profile.now}` };
}
