// Hybrid tech-stack icon loader:
// 1. Custom local icons in assets/icons/custom/ (highest priority, e.g. antigravity)
// 2. Cached sanitized icons from skillicons.dev in assets/icons/skillicons/
// 3. Live fetch from skillicons.dev when online and not yet cached.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fetchWithRetry } from "./github/client.mjs";

const BASE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "assets", "icons");
const CUSTOM_DIR = path.join(BASE, "custom");
const SKILL_DIR = path.join(BASE, "skillicons");

// Strip anything that could load or run something; keep only the inner drawing of the 256x256 icon.
// Ids are namespaced per icon so many icons can share one SVG document.
export function sanitizeIcon(svg, ns) {
  let s = String(svg)
    .replace(/<\?xml[^>]*>|<!DOCTYPE[^>]*>|<!--[\s\S]*?-->/gi, "")
    .replace(/<(script|foreignObject|image|style|use|a)\b[\s\S]*?(<\/\1>|\/>)/gi, "")
    .replace(/\s(on\w+|xlink:href|href|style|class)\s*=\s*("[^"]*"|'[^']*')/gi, "");
  const open = s.lastIndexOf("<svg");
  if (open >= 0) {
    const start = s.indexOf(">", open) + 1;
    s = s.slice(start, s.indexOf("</svg>", start));
  }
  s = s.replace(/\bid="([^"]+)"/g, `id="${ns}-$1"`).replace(/url\(#([^)]+)\)/g, `url(#${ns}-$1)`);
  if (/https?:\/\/|data:/i.test(s.replace(/xmlns(:\w+)?="[^"]*"/g, ""))) throw new Error(`icon ${ns} still has an external reference`);
  return s.trim();
}

export async function loadStackIcons(profile, { offline = false } = {}) {
  await mkdir(SKILL_DIR, { recursive: true });
  const ids = [...new Set(Object.values(profile.skillicons || {}).flatMap((v) => v.split(",").map((s) => s.trim()).filter(Boolean)))];
  const out = {};
  for (const id of ids) {
    for (const theme of ["light", "dark"]) {
      const customFile = path.join(CUSTOM_DIR, `${id}-${theme}.svg`);
      const skillFile = path.join(SKILL_DIR, `${id}-${theme}.svg`);
      let raw = await readFile(customFile, "utf8").catch(() => null);
      if (!raw) raw = await readFile(skillFile, "utf8").catch(() => null);
      if (!raw && !offline) {
        try {
          const res = await fetchWithRetry(`https://skillicons.dev/icons?i=${encodeURIComponent(id)}&theme=${theme}`, { headers: { "User-Agent": "profile-cards" } }, { retries: 3 });
          if (res.ok) { raw = await res.text(); await writeFile(skillFile, raw); }
        } catch (err) { console.error(`skillicon ${id} (${theme}) failed: ${err.message}`); }
      }
      if (raw) (out[id] ||= {})[theme] = sanitizeIcon(raw, `i-${id}-${theme[0]}`);
    }
  }
  return out;
}
