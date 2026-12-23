import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { deriveActivity, languageShares, yearsOnGitHub, capCertifications } from "../src/stats/derive.mjs";
import { validateProfile } from "../src/stats/validate.mjs";
import { loadFonts } from "../src/render/fonts.mjs";
import { rollNumber, boxPath, resetAnim } from "../src/render/svg.mjs";
import { crosshair, rulerTicks, doubleRule } from "../src/render/motifs.mjs";
import { sanitizeIcon, loadStackIcons } from "../src/icons.mjs";
import { renderReadme } from "../src/readme.mjs";
import { SLOT } from "../src/cards/kit.mjs";
import { R } from "../src/render/theme.mjs";
import { yearWindows } from "../src/github/collect.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SIZE_BUDGET = 150 * 1024;

test("streaks: current and longest", () => {
  const mk = (counts) => counts.map((c, i) => ({ date: `2026-01-${String(i + 1).padStart(2, "0")}`, contributionCount: c, weekday: i % 7 }));
  const a = deriveActivity(mk([1, 1, 0, 1, 1, 1, 0, 2]));
  assert.equal(a.longestStreak, 3);
  assert.equal(a.currentStreak, 1);
  const b = deriveActivity(mk([1, 1, 1, 0]));
  assert.equal(b.currentStreak, 3);
  assert.equal(b.activeDays, 3);
  assert.equal(b.biggestDay.count, 1);
});

test("largest-remainder language shares sum to 100", () => {
  const edges = (pairs) => pairs.map(([name, size]) => ({ size, node: { name } }));
  const shares = languageShares([
    { weight: 3, edges: edges([["Go", 700], ["TypeScript", 300]]) },
    { weight: 1, edges: edges([["Kotlin", 500], ["Go", 500]]) },
  ]);
  assert.equal(shares.reduce((a, l) => a + l.pct, 0), 100);
  assert.equal(shares[0].name, "Go");
  assert.ok(shares.every((l) => Number.isInteger(l.pct)));
});

test("empty language input", () => {
  assert.deepEqual(languageShares([]), []);
});

test("yearsOnGitHub", () => {
  assert.equal(yearsOnGitHub("2021-03-04T00:00:00Z", new Date("2026-12-19T00:00:00Z")), 5);
});

test("yearWindows produces contiguous non-overlapping UTC windows <= 365 days", () => {
  const created = new Date("2024-08-28T11:39:23Z");
  const now = new Date("2026-12-23T13:15:50Z");
  const wins = yearWindows(created, now);
  assert.equal(wins.length, 3);
  assert.equal(wins[0].from.toISOString(), "2024-08-28T00:00:00.000Z");
  assert.equal(wins[0].to.toISOString(), "2025-08-27T23:59:59.999Z");
  assert.equal(wins[1].from.toISOString(), "2025-08-28T00:00:00.000Z");
  assert.equal(wins[1].to.toISOString(), "2026-08-27T23:59:59.999Z");
  assert.equal(wins[2].from.toISOString(), "2026-08-28T00:00:00.000Z");
  assert.equal(wins[2].to.toISOString(), now.toISOString());
  for (let i = 0; i < wins.length; i++) {
    assert.ok(wins[i].to.getTime() - wins[i].from.getTime() < 365 * 86400000);
    if (i > 0) assert.equal(wins[i].from.getTime() - wins[i - 1].to.getTime(), 1);
  }
  const sameDay = yearWindows(new Date("2026-12-23T01:00:00Z"), new Date("2026-12-23T20:00:00Z"));
  assert.equal(sameDay.length, 1);
  assert.equal(sameDay[0].from.toISOString(), "2026-12-23T00:00:00.000Z");
  assert.equal(sameDay[0].to.toISOString(), "2026-12-23T20:00:00.000Z");
});

test("profile.json validates", async () => {
  const p = JSON.parse(await readFile(path.join(ROOT, "data", "profile.json"), "utf8"));
  assert.ok(validateProfile(p));
});

test("validator rejects bad shapes", () => {
  assert.throws(() => validateProfile({ name: "x" }), /handle/);
});

test("asymmetric editorial slots sum to full row width", () => {
  assert.equal(SLOT.w65 + SLOT.w35, SLOT.full);
  assert.equal(SLOT.w60 + SLOT.w40, SLOT.full);
  assert.equal(SLOT.half * 2, SLOT.full);
  assert.equal(SLOT.quarter * 4, SLOT.full);
});

test("editorial frame and geometric motifs produce valid SVG paths", () => {
  assert.equal(R.frame, 6);
  assert.equal(R.panel, 4);
  assert.equal(R.chip, 2);
  const rounded = boxPath(0, 0, 100, 60, R.frame);
  assert.match(rounded, /^M6 0H94A6 6/);
  assert.ok(rounded.endsWith("Z"));
  const sharp = boxPath(0, 0, 100, 60, 0);
  assert.equal(sharp, "M0 0H100V60H0Z");
  assert.match(crosshair(50, 50, 8), /<path d="M/);
  assert.match(rulerTicks(0, 10, 80), /<path d="M0 10H80/);
  assert.match(doubleRule(0, 10, 100, { primary: "#181A1F" }), /stroke-width="1\.5"/);
});

test("cards never set corner radii by hand (all go through box()/R tokens)", async () => {
  const dir = path.join(ROOT, "src", "cards");
  for (const f of await readdir(dir)) {
    const src = await readFile(path.join(dir, f), "utf8");
    assert.doesNotMatch(src, /\brx=|\bry=/, `${f} uses a raw rx/ry`);
  }
});

test("hybrid icon loader resolves custom antigravity icon and sanitized skillicons offline", async () => {
  const p = JSON.parse(await readFile(path.join(ROOT, "data", "profile.json"), "utf8"));
  const icons = await loadStackIcons(p, { offline: true });
  assert.ok(icons.antigravity?.light && icons.antigravity?.dark, "missing custom antigravity icon");
  assert.ok(icons.rust?.light && icons.rust?.dark, "missing cached rust icon");
  assert.ok(icons.go?.light && icons.flutter?.dark, "missing core skillicons");
});

test("generated SVGs are safe, sized and titled", async () => {
  const dir = path.join(ROOT, "dist", "cards");
  const files = (await readdir(dir)).filter((f) => f.endsWith(".svg"));
  assert.ok(files.length >= 2, "expected generated SVGs in dist/cards (run `npm run generate` first)");
  for (const f of files) {
    const svg = await readFile(path.join(dir, f), "utf8");
    assert.ok(Buffer.byteLength(svg) <= SIZE_BUDGET, `${f} over size budget`);
    assert.match(svg, /^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, `${f} missing svg root`);
    assert.match(svg, /<title>[^<]+<\/title>/, `${f} missing <title>`);
    assert.doesNotMatch(svg, /<script|<foreignObject|<image/i, `${f} has forbidden element`);
    const external = svg.replace(/xmlns="http:\/\/www\.w3\.org\/2000\/svg"/g, "").match(/https?:\/\//);
    assert.equal(external, null, `${f} references external URL`);
    const opens = (svg.match(/<g[\s>]/g) || []).length;
    const closes = (svg.match(/<\/g>/g) || []).length;
    assert.equal(opens, closes, `${f} unbalanced <g> tags`);
    assert.doesNotMatch(svg, /&(?!amp;|lt;|gt;|quot;|#)/, `${f} has unescaped ampersand`);
    assert.doesNotMatch(svg, /\d{4}-\d{2}-\d{2}T\d{2}:/, `${f} contains a timestamp`);
  }
});

test("digit-roll: one 0-9 strip per digit, final value at rest, separators static", async () => {
  await loadFonts();
  resetAnim();
  const out = rollNumber(0, 100, "10,086", { size: 40, fill: "#000" });
  const strips = out.match(/<g class="roll" style="--from:([\d.]+)px/g);
  assert.equal(strips.length, 5, "five digits, comma is not rolled");
  for (const [i, d] of [..."10086"].entries()) {
    const strip = out.split('<g class="roll"')[i + 1].split("</g>")[0];
    assert.equal((strip.match(/<text /g) || []).length, 10);
    assert.match(strip, new RegExp(`y="100"[^>]*>${d}<`));
  }
  assert.match(out, />,</);
  assert.match(out, /clip-path="url\(#dr\d+\)"/);
});

test("certifications: max 2 per issuer, newest first, overflow counted", () => {
  const certs = [
    ...Array.from({ length: 6 }, (_, i) => ({ name: `A${i}`, issuer: "Anthropic", year: "2026" })),
    { name: "B0", issuer: "Dicoding", year: "2024" }, { name: "B1", issuer: "Dicoding", year: "2025" }, { name: "B2", issuer: "Dicoding", year: "2023" },
    { name: "C0", issuer: "Sololearn", year: "" },
  ];
  const { shown, more } = capCertifications(certs, 2, 8);
  assert.deepEqual(shown.map((c) => c.name), ["A0", "A1", "B1", "B0", "C0"]);
  assert.equal(more, certs.length - shown.length);
  assert.equal(capCertifications(certs, 2, 3).shown.length, 3);
});

test("icon sanitizer strips images, scripts, external refs and namespaces ids", () => {
  const raw = `<svg width="48" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg"><g transform="translate(0,0)"><svg viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg">
    <script>alert(1)</script><image href="https://evil.test/x.png"/><a href="https://x"><path d="M0"/></a>
    <defs><linearGradient id="g1"/></defs><rect fill="url(#g1)" onload="x()" style="a" width="9"/></svg></g></svg>`;
  const s = sanitizeIcon(raw, "i-test");
  assert.doesNotMatch(s, /<image|<script|<a\b|https?:|onload|style=|<svg/i);
  assert.match(s, /id="i-test-g1"/);
  assert.match(s, /url\(#i-test-g1\)/);
  assert.equal((s.match(/<g[\s>]/g) || []).length, (s.match(/<\/g>/g) || []).length);
  assert.throws(() => sanitizeIcon('<svg><path d="x" fill="url(http://a)"/></svg>', "n"), /external/);
});

test("README generator: asymmetric percentages, links, no whitespace between tiles", () => {
  const tiles = [
    { key: "a", slot: "w65", group: "top", href: "https://x.test/?a=1&b=2", alt: "A <b>", themed: true },
    { key: "b", slot: "w35", group: "top", href: "https://y.test", alt: "B" },
    { key: "c", slot: "half", group: "mid", href: "mailto:me@x.test", alt: "C" },
  ];
  const md = renderReadme({ profile: { handle: "me" } }, tiles, "<div><!-- tiles: top --><!-- tiles: mid --></div> {{handle}}");
  assert.match(md, /width="65%"/);
  assert.match(md, /width="35%"/);
  assert.match(md, /width="50%"/);
  assert.match(md, /<\/a><a href="mailto:/, "no whitespace between inline tiles");
  assert.match(md, / me$/);
  assert.throws(() => renderReadme({ profile: { handle: "me" } }, tiles, "<!-- tiles: top -->"), /not placed/);
});

test("generated README.md: all local tiles exist, links everywhere, no emoji, no target=", async () => {
  const md = await readFile(path.join(ROOT, "..", "README.md"), "utf8");
  const files = new Set(await readdir(path.join(ROOT, "dist", "cards")));
  for (const [, f] of md.matchAll(/profile\/dist\/cards\/([^"]+\.svg)/g)) assert.ok(files.has(f), `README references missing ${f}`);
  assert.doesNotMatch(md, /target=|\sstyle=|\sclass=|readme-typing-svg/);
  assert.doesNotMatch(md, /\p{Extended_Pictographic}/u, "README contains an emoji");
  for (const k of ["hero-masthead", "experience", "project-", "social-", "footer"]) {
    const imgs = [...md.matchAll(new RegExp(`(<a href="[^"]+">)?(<picture>[^]*?)?<img src="profile/dist/cards/${k}[^"]*"`, "g"))];
    assert.ok(imgs.length, `no ${k} tiles`);
    for (const m of imgs) assert.ok(m[0].includes("<a href="), `${k} tile not linked`);
  }
});
