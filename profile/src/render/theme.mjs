// Design tokens: Swiss Editorial Dossier on the Creator OS palette.
// Sharp architectural frames, 1px hairline rules, and high-contrast light/dark surfaces.

export const R = { frame: 6, panel: 4, chip: 2, cell: 1, pad: 24 };

// Transparent outer padding baked into every SVG: two adjacent tiles meet with a 12px editorial gap.
export const GUTTER = 6;
export const GUTTER_Y = 6;
export const ROW = 900;

// Creator OS core palette (5 exact colors).
export const PAL = {
  ink: "#181A1F",
  slate: "#59606B",
  paper: "#F7F3EA",
  yellow: "#FFE39A",
  coral: "#FF7A66",
};

// Theme-independent editorial cover & feature surfaces (all contrast pairs >= 4.5:1 WCAG AA).
export const LOUD = {
  masthead: {
    bg: PAL.ink,
    fg: PAL.paper,
    sub: "#C2C6CF",
    faint: "#8E94A0",
    accent: PAL.yellow,
    coral: PAL.coral,
    rule: "#2D313B",
    ruleStrong: "#434957",
    panel: "#21242C",
  },
  dossier: {
    bg: PAL.yellow,
    fg: PAL.ink,
    sub: "#3E3415",
    faint: "#5C4E22",
    accent: PAL.coral,
    slate: PAL.slate,
    rule: "#DEC278",
    ruleStrong: PAL.ink,
    panel: "#F5D786",
  },
  rhythm: {
    bg: PAL.slate,
    fg: PAL.paper,
    sub: "#EAE5D9",
    faint: "#D2CEC4",
    accent: PAL.yellow,
    coral: PAL.coral,
    rule: "#6F7784",
    ruleStrong: "#8B93A0",
    panel: "#4F5661",
  },
  colophon: {
    bg: PAL.ink,
    fg: PAL.paper,
    sub: "#C2C6CF",
    faint: "#8E94A0",
    accent: PAL.yellow,
    coral: PAL.coral,
    rule: "#2D313B",
  },
};

// Adaptive neutral editorial sheets for GitHub Light & Dark mode.
export const THEMES = {
  light: {
    name: "light",
    surface: "#F7F3EA",
    panel: "#FFFDF8",
    rule: "#DDD6C5",
    ruleStrong: "#181A1F",
    text: "#181A1F",
    muted: "#59606B",
    faint: "#6E695E",
    accent: "#B83D2A", // WCAG AA (>= 5.2:1) on Paper
    accentSoft: "#FFE39A",
    accentInk: "#181A1F",
    coral: "#FF7A66",
    track: "#E5DFD2",
  },
  dark: {
    name: "dark",
    surface: "#1C1E24",
    panel: "#23262E",
    rule: "#2F333E",
    ruleStrong: "#F7F3EA",
    text: "#F7F3EA",
    muted: "#A6ACB8",
    faint: "#8C92A0",
    accent: "#FFE39A", // WCAG AA (>= 13:1) on Dark Ink
    accentSoft: "#FFE39A",
    accentInk: "#181A1F",
    coral: "#FF7A66",
    track: "#2D313B",
  },
};
