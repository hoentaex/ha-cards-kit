// Checks of a link button: is everything fine behind it? Pure, so it can be tested.
//
// Each check reads one entity. `ok` names the good state(s), any other state is a problem of `level` (default bad);
// `hint` / `warn` / `bad` are thresholds as on the chips ({ above }, { below } or { state }). The worst check wins. An
// entity without a usable state is never fine: it warns, unless the config names that state itself.
import { esc, isEntityId } from "../shared.js";
import { hitsChip } from "../chips/chip.js";
import { BAD, stateText, WARN } from "../kpi-tile/tile.js";

export const LEVELS = ["hint", "warn", "bad"];
export const ALERTS = ["band", "motif"];
export const LEVEL_COLOR = { hint: "var(--info-color, #039be5)", warn: WARN, bad: BAD };
export const LEVEL_ICON = { hint: "mdi:information", warn: "mdi:alert", bad: "mdi:alert-octagon" };

const TEXT = {
  de: {
    unavailable: "nicht verfügbar",
    unknown: "ohne Wert",
    missing: "nicht gefunden",
    now: "seit eben",
    min: (n) => `seit ${n} min`,
    h: (n) => `seit ${n} h`,
    d: (n) => `seit ${n} ${n === 1 ? "Tag" : "Tagen"}`,
  },
  en: {
    unavailable: "unavailable",
    unknown: "without value",
    missing: "not found",
    now: "just now",
    min: (n) => `for ${n} min`,
    h: (n) => `for ${n} h`,
    d: (n) => `for ${n} ${n === 1 ? "day" : "days"}`,
  },
};

/** "seit 12 min" / "for 12 min": short, as it stands in the band. */
export const fmtSince = (ms, lang) => {
  const T = TEXT[lang] || TEXT.en;
  const min = Math.floor(Math.max(0, ms) / 60_000);
  if (min < 1) return T.now;
  if (min < 60) return T.min(min);
  return min < 1440 ? T.h(Math.floor(min / 60)) : T.d(Math.floor(min / 1440));
};

const filled = (v) => v !== undefined && v !== null && v !== "";
const listOf = (v) => [].concat(v).map((x) => String(x).trim());
const isOk = (ok, state) =>
  listOf(ok).some((x) => x === state || (x !== "" && state !== "" && Number(x) === Number(state)));

/** One check: { level: "" | hint | warn | bad, text, detail }. The detail is the reading, or since when it is so. */
export function runCheck(check, hass, locale, lang, now) {
  const c = check || {};
  const T = TEXT[lang] || TEXT.en;
  const st = hass?.states?.[c.entity];
  const name = st?.attributes?.friendly_name || c.entity || "";
  if (!st) return { level: "warn", text: `${name} ${T.missing}`.trim(), detail: "" };
  const t = Date.parse(st.last_changed);
  const since = Number.isFinite(t) ? fmtSince(now - t, lang) : "";
  const num = st.state !== "" && Number.isFinite(Number(st.state)) ? Number(st.state) : null;
  for (const level of ["bad", "warn", "hint"]) {
    if (!hitsChip(hass, c[level], num, st.state)) continue;
    // A measured value changes all the time, so "since" would be wrong: show the reading.
    const v = stateText(hass, st, locale);
    const byState = filled(c[level].state);
    return { level, text: c.text || name, detail: byState ? since : [v.text, v.unit].filter(Boolean).join(" ") };
  }
  const named = filled(c.ok) && isOk(c.ok, st.state);
  if (!named && (st.state === "unavailable" || st.state === "unknown"))
    return { level: "warn", text: `${name} ${T[st.state]}`, detail: since };
  if (filled(c.ok) && !named)
    return { level: LEVELS.includes(c.level) ? c.level : "bad", text: c.text || name, detail: since };
  return { level: "", text: "", detail: "" };
}

export const hasChecks = (config) => Array.isArray(config?.checks) && config.checks.length > 0;

/** All checks as one status, the worst first (then the order of the list); `more`: further problems. Null without checks. */
export function computeStatus(config, hass, locale, lang, now) {
  if (!hasChecks(config)) return null;
  const found = config.checks.map((c) => runCheck(c, hass, locale, lang, now)).filter((r) => r.level);
  if (!found.length) return { level: "", text: "", detail: "", more: 0 };
  const rank = (r) => LEVELS.indexOf(r.level);
  const worst = found.reduce((a, b) => (rank(b) > rank(a) ? b : a));
  return { ...worst, more: found.length - 1 };
}

/** The line under the reason when it takes the value's place: "seit 12 min · +1". */
export const statusLine = (s) => [s.detail, s.more ? `+${s.more}` : ""].filter(Boolean).join(" · ");

/** The band: always two lines high, a reason of two lines pushes the detail out of view. Icons are filled in by the card. */
export const bandHTML = (s) =>
  `<span class="bi"><span data-icon="${LEVEL_ICON[s.level]}"></span>${s.more ? `+${s.more}` : ""}</span><span class="bl"><span class="br">${esc(s.text)}</span><span class="bq">${esc(s.detail)}</span></span>`;

/** Entity ids the checks read, thresholds given as an entity included. */
export const checkEntities = (config) =>
  hasChecks(config)
    ? config.checks
        .flatMap((c) => [c?.entity, ...LEVELS.flatMap((l) => [c?.[l]?.above, c?.[l]?.below])])
        .filter((v) => isEntityId(v))
    : [];
