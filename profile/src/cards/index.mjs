// Tile registry, in README order. Each module exports tiles(ctx) -> [{key, slot, href?, alt, group?, draw(theme)}].
// `group` ties tiles into one README row-set; `slot` is the README width (see kit.mjs).
import * as hero from "./hero.mjs";
import * as stats from "./stats.mjs";
import * as activity from "./activity.mjs";
import * as nowCard from "./now.mjs";
import * as experience from "./experience.mjs";
import * as education from "./education.mjs";
import * as lists from "./lists.mjs";
import * as stack from "./stack.mjs";
import * as footer from "./footer.mjs";

export const MODULES = [hero, stats, activity, nowCard, experience, education, lists, stack, footer];

export const allTiles = (ctx) => MODULES.flatMap((m) => m.tiles(ctx));
