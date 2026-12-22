// Design tokens. Palette: "Creator OS" (Ink, Slate, Paper, Soft Yellow, Coral Accent).
// Loud saturated cards alternate with calm neutral ones.

// Radius tokens. Corners are concentric: an inner radius is always outer radius − inset,
// so nested curves share one centre. All corners are drawn as continuous-curvature
// squircles by sq() in svg.mjs; pills use height/2.
//   card 36 ─(pad 20)→ tile 16 ─(inset 10)→ chip 6 ; pill = h/2 ; heatmap cell 2
export const R = { card: 36, pad: 20, tile: 16, inset: 10, chip: 6, cell: 2 };
R.tile = R.card - R.pad;
R.chip = R.tile - R.inset;

// Transparent outer padding baked into every SVG: two adjacent images => 2 * GUTTER visual gap.
export const GUTTER = 8;
export const GUTTER_Y = 8;
// README widths: each SVG is laid out on a 900-unit row (incl. gutters), so 1/2 = 450, 1/3 = 300, 1/4 = 225.
export const ROW = 900;

// Creator OS palette. Legacy token names are kept so card code stays unchanged:
// blue/violet are the Slate family, lime is Soft Yellow, orange is Coral, pink/lavender/teal are tints.
export const PAL = {
  ink: "#181A1F",
  paper: "#F7F3EA",
  blue: "#59606B", // Slate
  violet: "#3A3F49", // deep slate
  lime: "#FFE39A", // Soft Yellow
  orange: "#FF7A66", // Coral Accent
  pink: "#FFB4A6", // light coral
  lavender: "#D9D3C3", // warm sand
  teal: "#E9DFC4", // pale sand
};

// Per-card signature colours. fg = main text, sub = secondary text (>=4.5:1 on bg), accent = shapes/highlights.
export const LOUD = {
  hero: { bg: PAL.ink, fg: PAL.paper, sub: "#C9C6BF", accent: PAL.lime },
  stats: { bg: PAL.blue, fg: PAL.paper, sub: "#ECE7DB", accent: PAL.lime },
  activity: { bg: PAL.lime, fg: PAL.ink, sub: "#4A3C12", accent: PAL.blue },
  footer: { bg: PAL.ink, fg: PAL.paper, sub: "#C9C6BF", accent: PAL.lime },
};

// Neutral (calm) surfaces per GitHub theme.
export const THEMES = {
  light: {
    name: "light",
    surface: "#F7F3EA",
    stroke: "#E5DFD2",
    tile: "#FFFDF8",
    text: PAL.ink,
    muted: "#59606B",
    faint: "#857F70",
    track: "#E5DFD2",
  },
  dark: {
    name: "dark",
    surface: "#1E2027",
    stroke: "#2C2F38",
    tile: "#262932",
    text: PAL.paper,
    muted: "#A9AEB8",
    faint: "#7B8190",
    track: "#2E313B",
  },
};

// Calm cards each get ONE accent from their group's colour. `shape` is decorative;
// `light` / `dark` are readable text tones on the matching surface.
export const GROUP = {
  experience: { shape: PAL.orange, light: "#C2402C", dark: PAL.orange },
  education: { shape: PAL.lime, light: "#8A6500", dark: PAL.lime },
  stack: { shape: PAL.orange, light: "#C2402C", dark: PAL.orange },
  projects: { shape: PAL.lime, light: "#8A6500", dark: PAL.lime },
  shipped: { shape: PAL.orange, light: "#C2402C", dark: PAL.orange },
  writing: { shape: PAL.pink, light: "#C2402C", dark: PAL.pink },
  connect: { shape: PAL.orange, light: "#C2402C", dark: PAL.lime },
  now: { shape: PAL.lime, light: "#8A6500", dark: PAL.lime },
  more: { shape: PAL.blue, light: PAL.blue, dark: PAL.lime },
};
export const accentText = (group, t) => GROUP[group][t.name];

// Rotating colours for per-item tiles (projects) and chart series on loud cards.
export const CYCLE = [PAL.lime, PAL.blue, PAL.orange, PAL.violet, PAL.pink, PAL.teal];
