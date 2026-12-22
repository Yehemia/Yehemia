// Tile registry, in editorial README order.
// Each module exports tiles(ctx) -> [{ key, slot, href?, alt, group?, draw(theme) }].
import * as hero from "./hero.mjs";
import * as stats from "./stats.mjs";
import * as activity from "./activity.mjs";
import * as experience from "./experience.mjs";
import * as education from "./education.mjs";
import * as lists from "./lists.mjs";
import * as stack from "./stack.mjs";
import * as footer from "./footer.mjs";

export const MODULES = [hero, stats, activity, experience, education, lists, stack, footer];

export const allTiles = (ctx) => MODULES.flatMap((m) => m.tiles(ctx));
