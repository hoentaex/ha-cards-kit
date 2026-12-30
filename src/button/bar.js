// Button bar: which entries it shows and which one is active (pure, so it can be tested).
//
// An entry is a page (navigate), an option of a select helper (`entity` + `state`), a scene or anything that toggles.
// Active: the page shown now, the option selected, the scene used last of those in the bar, or an entity that is on.
import { cssColor, langOf } from "../shared.js";
import { isActive } from "../chips/chip.js";
import { STRINGS as TILE_STRINGS } from "../kpi-tile/tile.js";
import { defaultTap, domainOf, isGone, isStateless } from "./button.js";

const clean = (p) =>
  String(p || "")
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "") || "/";

/** Index of the entry whose page is shown: the exact path, else the longest one the path lies in (a dashboard). */
export const matchPath = (paths, current) => {
  const now = clean(current);
  let best = -1;
  let len = 0;
  paths.forEach((raw, i) => {
    if (!raw) return;
    const p = clean(raw);
    const score = p === now ? Number.POSITIVE_INFINITY : p !== "/" && now.startsWith(`${p}/`) ? p.length : 0;
    if (score > len) {
      best = i;
      len = score;
    }
  });
  return best;
};

const hasOption = (it) => !!it.entity && it.state !== undefined && it.state !== null && it.state !== "";

/** Tap action of an entry: the configured one, select the option, else the button's default. */
export const itemTap = (it) => {
  if (it.tap_action) return it.tap_action;
  const d = domainOf(it.entity);
  if (hasOption(it) && (d === "input_select" || d === "select"))
    return {
      action: "perform-action",
      perform_action: `${d}.select_option`,
      target: { entity_id: it.entity },
      data: { option: String(it.state) },
    };
  return defaultTap({ entity: it.entity, look: "switch" });
};

export function computeBar(config, hass, path) {
  const items = config?.items || [];
  const T = TILE_STRINGS[langOf(hass, config)];
  const taps = items.map(itemTap);
  const page = matchPath(
    taps.map((t) => (t.action === "navigate" ? t.navigation_path : "")),
    path,
  );
  let scene = -1;
  let latest = 0;
  items.forEach((it, i) => {
    if (domainOf(it.entity) !== "scene" || hasOption(it)) return;
    const t = Date.parse(hass?.states?.[it.entity]?.state);
    if (t > latest) {
      latest = t;
      scene = i;
    }
  });
  return items.map((it, i) => {
    const st = it.entity ? hass?.states?.[it.entity] : undefined;
    const na = !!it.entity && isGone(st);
    const leads = taps[i].action === "navigate";
    const active = leads
      ? i === page
      : na || !st
        ? false
        : hasOption(it)
          ? st.state === String(it.state)
          : isStateless(it.entity)
            ? i === scene
            : isActive(st);
    return {
      name: it.name || (hasOption(it) ? String(it.state) : st?.attributes?.friendly_name || it.entity || ""),
      icon: it.icon || "",
      // An option without an icon shows only its name, not the same helper icon on every entry.
      showIcon: !!it.icon || (!!st && !hasOption(it)),
      stateObj: st,
      color: cssColor(it.color) || cssColor(config.color) || cssColor("primary"),
      tap: taps[i],
      page: leads,
      na: na && !leads,
      note: na ? (st ? T[st.state] : T.missing) : "",
      act: taps[i].action !== "none" && (!na || leads),
      active,
    };
  });
}
