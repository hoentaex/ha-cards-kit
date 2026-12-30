// Chips: what one chip shows for its config and the states (pure, so it can be tested), its HTML and the rules of a
// row of chips.
//
// A chip is a small pill: the round tinted icon dot of the KPI tile, then the value. `show_name` adds the name as a
// small second line above the value; in a row with such a chip every chip takes the taller height. `show` hides a
// chip unless its entity is active (`active`) or above a threshold (`alert`).
import { esc, cssColor, langOf, localeOf } from "../shared.js";
import { autoColor, BAD, hits, stateText, WARN } from "../kpi-tile/tile.js";

export const STRINGS = {
  de: { unavailable: "nicht verfügbar", unknown: "unbekannt", missing: "Entity nicht gefunden" },
  en: { unavailable: "unavailable", unknown: "unknown", missing: "Entity not found" },
};

export const ALIGNMENTS = ["start", "center", "end", "justify"];
export const SHOWS = ["always", "active", "alert"];
const JUSTIFY = { start: "flex-start", center: "center", end: "flex-end", justify: "space-between" };

/** CSS justify-content of a row for `alignment` (start, center, end, justify); start when unknown. */
export const justifyOf = (alignment) => JUSTIFY[alignment] || JUSTIFY.start;

// Chip color by domain where the tile's device class colors do not fit (lights, people, covers, …).
const DOMAIN_COLOR = {
  light: "amber",
  switch: "primary",
  input_boolean: "primary",
  fan: "cyan",
  climate: "deep-orange",
  water_heater: "deep-orange",
  person: "green",
  device_tracker: "green",
  weather: "orange",
  sun: "amber",
  lock: "green",
  cover: "purple",
  media_player: "indigo",
  alarm_control_panel: "teal",
  vacuum: "teal",
  update: "blue",
};
const domainOf = (st) => st?.entity_id?.split(".")[0] || "";
export const chipColor = (st) => cssColor(DOMAIN_COLOR[domainOf(st)]) || autoColor(st);

// States that count as inactive: per domain, else these words; a number counts as active unless it is 0.
const OFF_BY_DOMAIN = {
  lock: ["locked"],
  cover: ["closed"],
  valve: ["closed"],
  person: ["not_home"],
  device_tracker: ["not_home"],
  alarm_control_panel: ["disarmed"],
  media_player: ["off", "standby", "idle"],
  climate: ["off"],
  vacuum: ["docked", "idle"],
  timer: ["idle"],
  sun: ["below_horizon"],
};
const OFF_WORDS = ["off", "closed", "idle", "standby", "not_home", "none", "false", ""];
// Domains that are either on or off: their off state greys the chip. A sensor's text never does.
const TOGGLES = new Set([
  "binary_sensor",
  "switch",
  "input_boolean",
  "light",
  "fan",
  "lock",
  "cover",
  "valve",
  "person",
  "device_tracker",
  "media_player",
  "climate",
  "vacuum",
  "alarm_control_panel",
  "siren",
  "humidifier",
  "automation",
  "script",
  "update",
  "remote",
]);

/** Whether a state counts as active (on, open, home, playing, a number other than 0, …). */
export const isActive = (st) => {
  if (!st || st.state === "unavailable" || st.state === "unknown") return false;
  const off = OFF_BY_DOMAIN[domainOf(st)];
  if (off) return !off.includes(st.state);
  const n = Number(st.state);
  if (st.state !== "" && Number.isFinite(n)) return n !== 0;
  return !OFF_WORDS.includes(st.state);
};

/** Threshold: { above } / { below } on the number (as the KPI tile), or { state } (one state or a list). */
export const hitsChip = (hass, th, num, state) => {
  if (!th || typeof th !== "object") return false;
  if (th.state !== undefined && th.state !== null && th.state !== "")
    return []
      .concat(th.state)
      .map((s) => String(s).trim())
      .includes(state);
  return num !== null && num !== undefined && hits(hass, th, num);
};

/** The value of a chip: the temperature for a weather entity, else the state as the tile shows it. */
export const chipValue = (hass, st, locale, digits) => {
  if (domainOf(st) === "weather" && Number.isFinite(Number(st.attributes?.temperature))) {
    const t = { ...st, state: String(st.attributes.temperature), attributes: {} };
    const v = stateText(hass, t, locale, digits);
    return { ...v, unit: st.attributes.temperature_unit || "" };
  }
  return stateText(hass, st, locale, digits);
};

/**
 * Everything one chip shows. `main` is what the one line holds: "value", "name" or "" (icon only); `two` adds the
 * name above the value. `hidden`: `show` hides the chip now. `na`: no value (not found, unavailable, unknown).
 */
export function computeChip(config, hass) {
  if (config?.type === "spacer") return { spacer: true };
  const c = config || {};
  const T = STRINGS[langOf(hass, c)];
  const locale = localeOf(hass, langOf(hass, c));
  const id = c.entity;
  const st = id ? hass?.states?.[id] : undefined;
  const name = c.name || st?.attributes?.friendly_name || id || "";
  const showName = c.show_name === true;
  const showState = c.show_state !== false && !!id;
  const show = SHOWS.includes(c.show) ? c.show : "always";
  const main = showState ? "value" : showName || (!id && c.name) ? "name" : "";
  const base = { name, icon: c.icon || "", stateObj: st, entity: id || "", main, two: showState && showName };
  // A chip without an entity: an action (menu, navigation) with an icon and maybe a name.
  if (!id)
    return {
      ...base,
      na: false,
      value: "",
      unit: "",
      level: "",
      off: false,
      hidden: false,
      color: cssColor(c.color) || cssColor("primary"),
    };
  const na = !st || st.state === "unavailable" || st.state === "unknown";
  if (na)
    return {
      ...base,
      na: true,
      value: "–",
      unit: "",
      note: st ? T[st.state] : T.missing,
      level: "",
      off: false,
      hidden: show !== "always",
      color: cssColor("disabled"),
    };
  const digits = c.digits === undefined || c.digits === "" ? undefined : Number(c.digits);
  const v = chipValue(hass, st, locale, Number.isInteger(digits) ? digits : undefined);
  const level = hitsChip(hass, c.bad, v.num, st.state) ? "bad" : hitsChip(hass, c.warn, v.num, st.state) ? "warn" : "";
  const active = isActive(st);
  const off = !level && TOGGLES.has(domainOf(st)) && !active;
  const own = cssColor(c.color) || chipColor(st);
  return {
    ...base,
    na: false,
    value: v.text,
    unit: c.unit ?? v.unit,
    level,
    off,
    hidden: show === "active" ? !active : show === "alert" ? !level : false,
    color: level === "bad" ? BAD : level === "warn" ? WARN : off ? cssColor("disabled") : own,
  };
}

/** A row is tall (44 px) when a shown chip has two lines; hidden chips and spacers do not count. */
export const rowTall = (chips) => chips.some((ch) => !ch.spacer && !ch.hidden && ch.two);

/** Classes of a chip's element. `act`: it can be tapped. */
export const chipClass = (ch, act) =>
  [
    "chip",
    ch.level,
    ch.off ? "off" : "",
    ch.na ? "na" : "",
    ch.main ? "" : "only",
    ch.two ? "two" : "",
    ch.hidden ? "gone" : "",
    act ? "act" : "",
  ]
    .filter(Boolean)
    .join(" ");

/** The chip's text (the icon goes into `.ic` by the card). Empty for an icon-only chip. */
export function chipText(ch) {
  if (!ch.main) return "";
  const value = `<span class="vl">${esc(ch.value)}${ch.unit ? `<small>${esc(ch.unit)}</small>` : ""}</span>`;
  if (ch.main === "name") return `<span class="vl">${esc(ch.name)}</span>`;
  return ch.two ? `<span class="nm">${esc(ch.name)}</span>${value}` : value;
}

/** What a screen reader says and the tooltip shows: name, value and unit, or why there is no value. */
export const chipLabel = (ch) =>
  [ch.name, ch.na ? ch.note : ch.main === "value" ? `${ch.value}${ch.unit ? ` ${ch.unit}` : ""}` : ""]
    .filter(Boolean)
    .join(": ");

/** Tap action of a chip: the configured one, else more-info with an entity and nothing without. */
export const tapOf = (config) => config?.tap_action || { action: config?.entity ? "more-info" : "none" };

/** Entity ids a chip reads: its own and those named by its thresholds. */
export const chipEntities = (config) =>
  [config?.entity, config?.warn?.above, config?.warn?.below, config?.bad?.above, config?.bad?.below].filter(
    (v) => typeof v === "string" && v.includes("."),
  );
