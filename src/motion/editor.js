// The "Animation" group of both editors: flat fields anim_* for the card's `animation`.
import { animationConfig, EFFECT_NAMES, INTENSITIES } from "./config.js";

const LABELS = {
  de: {
    g_animation: "Animation",
    anim_on: "Sanfte Bewegung",
    anim_effect: "Effekt im Hintergrund",
    anim_intensity: "Stärke",
    anim_when: "Effekt zeigen",
    anim_values: "Werte gleiten lassen",
    fx_auto: "Automatisch (passend zur Entity)",
    fx_none: "Keiner, nur gleitende Werte",
    fx_flow: "Fluss (Leistung, Datenrate)",
    fx_cells: "Zellen (Energie, kWh)",
    fx_sun: "Sonne (PV, Helligkeit)",
    fx_level: "Füllstand (Batterie, Tank)",
    fx_warmth: "Wärme (Temperatur)",
    fx_snow: "Schnee (Frost)",
    fx_drops: "Tropfen (Luftfeuchte)",
    fx_rain: "Regen",
    fx_wind: "Wind",
    fx_bubbles: "Blasen (CO₂, Gas)",
    fx_dust: "Staub (Feinstaub)",
    fx_glow: "Leuchten",
    in_subtle: "Dezent",
    in_normal: "Normal",
    in_strong: "Kräftig",
    wh_always: "Immer",
    wh_alert: "Nur bei Warnung oder kritisch",
    h_anim_on: "Steht still, wenn am Gerät „Bewegung reduzieren“ eingestellt ist",
    h_anim_effect: "Füllstand braucht %, oder einen Bereich mit Max; mit Max folgt der Effekt dem Wert genauer",
    h_anim_values: "Zahl, Balken und Bogen laufen zum neuen Wert",
  },
  en: {
    g_animation: "Animation",
    anim_on: "Soft motion",
    anim_effect: "Effect in the background",
    anim_intensity: "Strength",
    anim_when: "Show the effect",
    anim_values: "Let values glide",
    fx_auto: "Automatic (fits the entity)",
    fx_none: "None, gliding values only",
    fx_flow: "Flow (power, data rate)",
    fx_cells: "Cells (energy, kWh)",
    fx_sun: "Sun (solar, brightness)",
    fx_level: "Level (battery, tank)",
    fx_warmth: "Warmth (temperature)",
    fx_snow: "Snow (frost)",
    fx_drops: "Drops (humidity)",
    fx_rain: "Rain",
    fx_wind: "Wind",
    fx_bubbles: "Bubbles (CO₂, gas)",
    fx_dust: "Dust (particulates)",
    fx_glow: "Glow",
    in_subtle: "Subtle",
    in_normal: "Normal",
    in_strong: "Strong",
    wh_always: "Always",
    wh_alert: "On warning or critical only",
    h_anim_on: "Stands still when the device is set to reduce motion",
    h_anim_effect: "Level needs % or a range with a max; with a max the effect follows the value more closely",
    h_anim_values: "Number, bar and arc run to the new value",
  },
};

const t = (lang, name) => (LABELS[lang] || LABELS.en)[name];
export const animationLabel = (lang, name) => t(lang, name);
export const animationHelper = (lang, name) => (name.startsWith("anim_") ? t(lang, `h_${name}`) : undefined);

const select = (lang, name, values, prefix) => ({
  name,
  selector: { select: { mode: "dropdown", options: values.map((v) => ({ value: v, label: t(lang, prefix + v) })) } },
});

/** The group for ha-form; without the switch on, only the switch. */
export const animationGroup = (lang, data) => ({
  type: "expandable",
  name: "",
  title: t(lang, "g_animation"),
  flatten: true,
  schema: [
    { name: "anim_on", selector: { boolean: {} } },
    ...(data.anim_on
      ? [
          select(lang, "anim_effect", ["auto", "none", ...EFFECT_NAMES], "fx_"),
          ...(data.anim_effect === "none"
            ? []
            : [
                select(lang, "anim_intensity", INTENSITIES, "in_"),
                select(lang, "anim_when", ["always", "alert"], "wh_"),
              ]),
          { name: "anim_values", selector: { boolean: {} } },
        ]
      : []),
  ],
});

export const animationToForm = (config) => {
  const a = animationConfig(config);
  if (!a) return { anim_on: false };
  return {
    anim_on: true,
    anim_effect: a.effect,
    anim_intensity: a.intensity,
    anim_when: a.when,
    anim_values: a.values,
  };
};

/** The card's `animation`: the effect and whatever differs from the defaults; undefined when off. */
export const animationFromForm = (d) => {
  if (!d.anim_on) return undefined;
  const a = { effect: d.anim_effect || "auto" };
  if (d.anim_intensity && d.anim_intensity !== "subtle") a.intensity = d.anim_intensity;
  if (d.anim_when === "alert") a.when = "alert";
  if (d.anim_values === false) a.values = false;
  return a;
};
