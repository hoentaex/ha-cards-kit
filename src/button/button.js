// Button: what it shows for its config and the states (pure, so it can be tested).
//
// Two looks. "switch": the whole tile is the switch, on = the tile's color. A light tint is not used for "on", as it
// means a warning on the kit's tiles. "link": leads to another page, with a live value of it. Both use the KPI tile's
// structure and type scale: small name over the value; without a value the name takes the value's place.
// A link can also check whether all is well behind it (checks.js) and then shows the reason: as a band at the bottom, or
// as a warning sign in place of its motif.
import { cssColor, esc, langOf, localeOf } from "../shared.js";
import { chipColor, chipValue, isActive } from "../chips/chip.js";
import { ALERTS, bandHTML, checkEntities, computeStatus, LEVEL_COLOR, LEVEL_ICON, statusLine } from "./checks.js";
import { rowsOf, sublineOf, STRINGS as TILE_STRINGS } from "../kpi-tile/tile.js";

export const STRINGS = {
  de: { hold: "1 s halten", holding: "Weiter halten …", done: "Ausgelöst" },
  en: { hold: "Hold for 1 s", holding: "Keep holding …", done: "Done" },
};
export const LOOKS = ["switch", "link"];
export const HOLD_MS = 1000;

export const domainOf = (id) => (typeof id === "string" ? id.split(".")[0] : "");
// Their state is a time or nothing: no value to show and never "on". "unknown" only means not used yet.
const STATELESS = new Set(["scene", "button", "input_button"]);
export const isStateless = (id) => STATELESS.has(domainOf(id));
const TOGGLES = new Set([
  "light",
  "switch",
  "input_boolean",
  "fan",
  "humidifier",
  "siren",
  "group",
  "automation",
  "script",
  "scene",
  "button",
  "input_button",
]);
// Doors and gates: a stray tap must not open them, so they toggle by themselves only with `hold`.
const GUARDED = new Set(["lock", "cover", "valve"]);

const LEADS_ON = ["navigate", "url"];
/** The look: the configured one, else "link" when the tap leads to a page, else "switch". */
export const lookOf = (config) =>
  LOOKS.includes(config?.look) ? config.look : LEADS_ON.includes(config?.tap_action?.action) ? "link" : "switch";

/** Tap action when none is configured. */
export const defaultTap = (config) => {
  if (!config?.entity) return { action: "none" };
  const d = domainOf(config.entity);
  const toggles = lookOf(config) === "switch" && (TOGGLES.has(d) || (config.hold === true && GUARDED.has(d)));
  return { action: toggles ? "toggle" : "more-info" };
};
export const tapOf = (config) => config?.tap_action || defaultTap(config);

/** Whether an entity has no usable state: not found, unavailable, or unknown (fine for stateless ones). */
export const isGone = (st) =>
  !st || st.state === "unavailable" || (st.state === "unknown" && !isStateless(st.entity_id));

/** The value: a light's brightness or a fan's speed in % while on, nothing for stateless entities, else the state. */
const shownValue = (hass, st, locale, digits) => {
  const d = domainOf(st.entity_id);
  if (isStateless(st.entity_id) || (d === "script" && st.state === "off")) return { text: "", unit: "" };
  const a = st.attributes || {};
  if (st.state === "on") {
    if (d === "light" && Number.isFinite(a.brightness))
      return { text: String(Math.max(1, Math.round((a.brightness / 255) * 100))), unit: "%" };
    if (d === "fan" && Number.isFinite(a.percentage)) return { text: String(Math.round(a.percentage)), unit: "%" };
  }
  return chipValue(hass, st, locale, digits);
};

/**
 * Everything the button shows. `on` / `off` only for an entity with a state; `na`: no usable state; `act`: it can be
 * tapped (a link also without a state, as it still leads to its page).
 */
export function computeButton(config, hass, now = Date.now()) {
  const b = computeBase(config, hass, now);
  const lang = langOf(hass, config);
  const status = b.look === "link" ? computeStatus(config, hass, localeOf(hass, lang), lang, now) : null;
  if (!status) return b;
  if (!status.level) return { ...b, status, sub: b.rows > 1 && !b.na ? b.sub || "OK" : "" };
  const { level } = status;
  // Warn and bad color the card like the kit's tiles; a hint keeps it neutral.
  const out = {
    ...b,
    status,
    level,
    alert: ALERTS.includes(config.alert) ? config.alert : ALERTS[0],
    pulse: config.pulse === true && level === "bad",
    color: level === "hint" ? b.color : LEVEL_COLOR[level],
    levelColor: LEVEL_COLOR[level],
    sub: "",
  };
  if (out.alert === "band" && b.rows > 1) return out;
  // The sign and the reason take the place of icon and value (at 1 row in both variants).
  return { ...out, na: false, icon: LEVEL_ICON[level], value: status.text, unit: "", sub: statusLine(status) };
}

function computeBase(config, hass, now) {
  const c = config || {};
  const lang = langOf(hass, c);
  const locale = localeOf(hass, lang);
  const look = lookOf(c);
  const id = c.entity;
  const st = id ? hass?.states?.[id] : undefined;
  const na = !!id && isGone(st);
  const tap = tapOf(c).action;
  const base = {
    look,
    rows: rowsOf(c),
    name: c.name || st?.attributes?.friendly_name || id || "",
    icon: c.icon || "",
    stateObj: st,
    na,
    hold: c.hold === true,
    fill: c.active !== "icon",
    on: false,
    off: false,
    value: "",
    unit: "",
    sub: "",
    act: tap !== "none" && (!na || (look === "link" && LEADS_ON.includes(tap))),
  };
  if (na) {
    const T = TILE_STRINGS[lang];
    const value = c.show_state === false ? "" : st ? T[st.state] : T.missing;
    return { ...base, value, color: look === "link" && cssColor(c.color) ? cssColor(c.color) : cssColor("disabled") };
  }
  const color = cssColor(c.color) || (st ? chipColor(st) : cssColor("primary"));
  if (st && c.show_state !== false) {
    const digits = c.digits === undefined || c.digits === "" ? undefined : Number(c.digits);
    const v = shownValue(hass, st, locale, Number.isInteger(digits) ? digits : undefined);
    base.value = v.text;
    base.unit = v.text === "" ? "" : (c.unit ?? v.unit);
  }
  if (!base.value && base.hold) base.value = STRINGS[lang].hold;
  const stateful = look === "switch" && st && !isStateless(id);
  const on = !!stateful && isActive(st);
  return {
    ...base,
    color,
    on,
    off: !!stateful && !on,
    sub: look === "link" ? sublineOf(c, hass, st || {}, locale, lang, now) : "",
  };
}

/** Classes of the card. `solo`: no value, the name takes its place. */
export const buttonClass = (b) =>
  [
    b.look,
    `r${b.rows}`,
    b.on ? "on" : "",
    b.off ? "off" : "",
    b.on ? (b.fill ? "fill" : "dot") : "",
    b.na ? "na" : "",
    b.value ? "" : "solo",
    b.hold && b.act ? "hold" : "",
    b.act ? "act" : "",
    ...(b.level ? [b.level, b.alert, "alert", b.pulse ? "pulse" : ""] : []),
  ]
    .filter(Boolean)
    .join(" ");

/** The text block. `note` replaces the value for a moment (hold hint, done). */
export function buttonText(b, note = "") {
  const value = note || b.value;
  const sub =
    b.sub && b.rows > 1
      ? `<span class="ks">${b.status && !b.level ? '<span data-icon="mdi:check"></span>' : ""}${esc(b.sub)}</span>`
      : "";
  if (!value) return `<span class="kv">${esc(b.name)}</span>${sub}`;
  const unit = !note && b.unit ? `<small>${esc(b.unit)}</small>` : "";
  return `<span class="kk">${esc(b.name)}</span><span class="kv">${esc(value)}${unit}</span>${sub}`;
}

/** The band at the bottom, "" when there is none. */
export const buttonBand = (b) => (b.level && b.alert === "band" && b.rows > 1 ? bandHTML(b.status) : "");

/** What a screen reader says and the tooltip shows. */
export const buttonLabel = (b) => {
  const value = [b.value, b.unit].filter(Boolean).join(" ");
  const why = b.level ? [b.status.text, b.status.detail, b.status.more ? `+${b.status.more}` : ""] : [];
  return [b.name, [value === b.status?.text ? "" : value, ...why].filter(Boolean).join(", ")]
    .filter(Boolean)
    .join(": ");
};

/** Entity ids the button reads. */
export const buttonEntities = (c) =>
  [c?.entity, c?.subline?.entity, ...checkEntities(c)].filter((v) => typeof v === "string" && v);
