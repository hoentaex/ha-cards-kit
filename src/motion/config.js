// Soft motion of the tiles (`animation`): what moves for a config and a value (pure, so it can be tested).
// Off without the key. Two parts: values glide to their new position, and an effect behind the content.
import { numberOf } from "../shared.js";

export const EFFECT_NAMES = [
  "flow",
  "cells",
  "sun",
  "level",
  "warmth",
  "snow",
  "drops",
  "rain",
  "wind",
  "bubbles",
  "dust",
  "glow",
];
export const INTENSITIES = ["subtle", "normal", "strong"];

/** The card's animation ({ effect, intensity, when, values }), or null without one. `true` takes the defaults. */
export const animationConfig = (config) => {
  const a = config?.animation;
  if (!a) return null;
  const o = typeof a === "object" ? a : {};
  return {
    effect: o.effect === "none" || EFFECT_NAMES.includes(o.effect) ? o.effect : "auto",
    intensity: INTENSITIES.includes(o.intensity) ? o.intensity : "subtle",
    when: o.when === "alert" ? "alert" : "always",
    values: o.values !== false,
  };
};

const BY_CLASS = {
  power: "flow",
  apparent_power: "flow",
  current: "flow",
  data_rate: "flow",
  energy: "cells",
  battery: "level",
  volume_storage: "level",
  temperature: "warmth",
  humidity: "drops",
  moisture: "drops",
  precipitation: "rain",
  precipitation_intensity: "rain",
  wind_speed: "wind",
  illuminance: "sun",
  carbon_dioxide: "bubbles",
  volatile_organic_compounds: "bubbles",
  volatile_organic_compounds_parts: "bubbles",
  gas: "bubbles",
  pm1: "dust",
  pm25: "dust",
  pm10: "dust",
};
// For sensors without a device class.
const BY_UNIT = {
  W: "flow",
  kW: "flow",
  A: "flow",
  Wh: "cells",
  kWh: "cells",
  MWh: "cells",
  L: "level",
  "°C": "warmth",
  "°F": "warmth",
  "km/h": "wind",
  "m/s": "wind",
  mph: "wind",
  "mm/h": "rain",
  lx: "sun",
  ppm: "bubbles",
  "µg/m³": "dust",
};

// Values in the unit of RANGE: °C, km/h, mm (per hour).
const toBase = (v, unit) => {
  if (unit === "°F") return ((v - 32) * 5) / 9;
  if (unit === "m/s") return v * 3.6;
  if (unit === "mph") return v * 1.609;
  if (unit === "kn") return v * 1.852;
  if (unit === "in" || unit === "in/h") return v * 25.4;
  return v;
};
const FROST = 3;
// Usual range per effect, for a value without a configured maximum.
const RANGE = {
  warmth: [0, 35],
  snow: [FROST, -12],
  drops: [30, 80],
  wind: [0, 80],
  rain: [0, 10],
  bubbles: [400, 2000],
  dust: [0, 75],
};
const RANGE_UNITS = {
  warmth: ["°C", "°F"],
  snow: ["°C", "°F"],
  drops: ["%"],
  wind: ["km/h", "m/s", "mph", "kn"],
  rain: ["mm", "mm/h", "in", "in/h"],
  bubbles: ["ppm"],
  dust: ["µg/m³"],
};

const unitOf = (st) => st?.attributes?.unit_of_measurement || "";

/** The effect that fits the entity: by device class, else by unit, else a breathing glow. */
export const autoEffect = (config, hass, model) => {
  const st = model.stateObj;
  const unit = unitOf(st);
  const effect = BY_CLASS[st?.attributes?.device_class] || BY_UNIT[unit] || "glow";
  // Home Assistant has no class for solar power; the icon tells it.
  const icon = config?.icon || hass?.entities?.[st?.entity_id]?.icon || st?.attributes?.icon || "";
  if (effect === "flow" && /solar|sun/.test(icon)) return "sun";
  if (effect === "warmth" && toBase(model.num, unit) < FROST) return "snow";
  if (effect === "level" && !Number.isFinite(model.fill)) return "glow";
  return effect;
};

const share = (v, [lo, hi]) => Math.max(0, Math.min(1, (v - lo) / (hi - lo)));

/**
 * How lively the effect is (0–1): the configured range (bar or arc), else the usual range of the effect's unit, else
 * the percentage, else the middle; 0 stands still. A negative flow counts by its amount.
 */
export const livelyOf = (effect, config, hass, model) => {
  const max = numberOf(hass, config?.bar?.max ?? config?.max);
  const unit = unitOf(model.stateObj);
  if (effect === "flow" && model.num < 0) return max > 0 ? share(-model.num, [0, max]) : 0.5;
  if (Number.isFinite(max) && Number.isFinite(model.fill)) return model.fill / 100;
  if (RANGE_UNITS[effect]?.includes(unit)) return share(toBase(model.num, unit), RANGE[effect]);
  if (Number.isFinite(model.fill)) return model.fill / 100;
  return model.num === 0 ? 0 : 0.5;
};

/**
 * The effect to draw for a tile's model, or null: none configured, no numeric value, or only wanted on a warning.
 * `p` is the fill 0–100 (undefined without a range), `dir` -1 for negative values.
 */
export const effectOf = (config, hass, model) => {
  const a = animationConfig(config);
  if (!a || a.effect === "none" || model.na || !Number.isFinite(model.num)) return null;
  if (a.when === "alert" && !model.level) return null;
  let effect = a.effect === "auto" ? autoEffect(config, hass, model) : a.effect;
  if (effect === "level" && !Number.isFinite(model.fill)) effect = "glow";
  return {
    effect,
    intensity: a.intensity,
    f: livelyOf(effect, config, hass, model),
    p: model.fill,
    dir: model.num < 0 ? -1 : 1,
  };
};
