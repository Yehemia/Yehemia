// Shared card utilities: asymmetric editorial slots, sharp corner arrows, and date formatters.
import { GUTTER, R } from "../render/theme.mjs";
import { box } from "../render/svg.mjs";

// Asymmetric editorial slots on a 900-unit row. Card content width = slot - 2 * GUTTER.
// Valid full rows: full (900), w65 + w35 (900), w60 + w40 (900), half * 2 (900), quarter * 4 (900).
export const SLOT = {
  full: 900,
  w65: 585,
  w60: 540,
  half: 450,
  w40: 360,
  w35: 315,
  quarter: 225,
};
export const W = Object.fromEntries(Object.entries(SLOT).map(([k, v]) => [k, v - GUTTER * 2]));

const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const fmtDate = (iso) => (iso ? `${Number(iso.slice(8, 10))} ${MON3[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}` : "");
export const fmtYM = (ym) => (ym ? `${MON3[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}` : "Now");

// Crisp editorial external-link mark inside a sharp 2px-radius micro-frame.
export function extArrow(x, y, { fill = "none", stroke, color, s = 22 } = {}) {
  const c = s / 2, a = s * 0.2;
  return (fill !== "none" || stroke ? box(x, y, s, s, { r: R.chip, fill, stroke }) : "") +
    `<path d="M${+(x + c - a).toFixed(2)} ${+(y + c + a).toFixed(2)}L${+(x + c + a).toFixed(2)} ${+(y + c - a).toFixed(2)}M${+(x + c - a * 0.6).toFixed(2)} ${+(y + c - a).toFixed(2)}H${+(x + c + a).toFixed(2)}V${+(y + c + a * 0.6).toFixed(2)}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter"/>`;
}

export const star = (x, y, fill, s = 11) =>
  `<path transform="translate(${x} ${y}) scale(${s / 1024})" d="M512 72l132 268 296 43-214 209 51 295-265-139-265 139 51-295L84 383l296-43z" fill="${fill}"/>`;

// 24x24 icon path placed at (x,y) with size s.
export const icon = (d, x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s / 24})" d="${d}" fill="${fill}"/>`;
