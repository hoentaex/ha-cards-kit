// Visual editors (ha-form) of the chips card and the chip badge. The card edits its chips as a list (Home Assistant's
// object selector: add, edit in a dialog, drag to sort, delete); the badge is one chip as a flat form. Thresholds are
// flat in the form (direction + value) and nested in the YAML. Keys the editors do not know are kept.
import { langOf } from "../shared.js";
import { ALIGNMENTS, SHOWS } from "./chip.js";

const LABELS = {
  de: {
    alignment: "Ausrichtung",
    al_start: "Links",
    al_center: "Mitte",
    al_end: "Rechts",
    al_justify: "Verteilt",
    overflow: "Zu viele Chips",
    ov_wrap: "Umbrechen",
    ov_scroll: "Seitlich wischen",
    pulse: "Pulsieren bei Warnung",
    chips: "Chips",
    type: "Art",
    ty_chip: "Chip",
    ty_spacer: "Abstand",
    entity: "Entity",
    name: "Name",
    icon: "Icon",
    color: "Farbe",
    unit: "Einheit",
    digits: "Nachkommastellen",
    show_name: "Name als zweite Zeile",
    hide_state: "Ohne Wert (nur Icon oder Name)",
    show: "Zeigen",
    sh_always: "Immer",
    sh_active: "Nur wenn aktiv (an, offen, zuhause …)",
    sh_alert: "Nur bei Warnung oder kritisch",
    warn_dir: "Warnung wenn",
    warn_value: "Wert",
    bad_dir: "Kritisch wenn",
    bad_value: "Wert",
    above: "über",
    below: "unter",
    state: "Zustand ist",
    tap_action: "Aktion beim Tippen",
    g_thresholds: "Schwellen",
    g_more: "Mehr",
    h_alignment: "„Abstand“-Chips wirken nur bei Links: sie schieben die folgenden Chips nach rechts",
    h_pulse: "Ein sanfter Ring um Chips mit Warnung; aus bei „Bewegung reduzieren“",
    h_type: "Abstand: schiebt die folgenden Chips nach rechts (nur bei Ausrichtung Links)",
    h_show_name: "In einer Reihe mit zweizeiligen Chips werden alle gleich hoch",
    h_warn_value: "Zahl, Entity oder bei „Zustand ist“ z. B. on oder open (mehrere mit Komma)",
  },
  en: {
    alignment: "Alignment",
    al_start: "Left",
    al_center: "Center",
    al_end: "Right",
    al_justify: "Spread",
    overflow: "Too many chips",
    ov_wrap: "Wrap",
    ov_scroll: "Swipe sideways",
    pulse: "Pulse on warning",
    chips: "Chips",
    type: "Type",
    ty_chip: "Chip",
    ty_spacer: "Spacer",
    entity: "Entity",
    name: "Name",
    icon: "Icon",
    color: "Color",
    unit: "Unit",
    digits: "Decimals",
    show_name: "Name as a second line",
    hide_state: "Without value (icon or name only)",
    show: "Show",
    sh_always: "Always",
    sh_active: "Only when active (on, open, home …)",
    sh_alert: "Only on warning or critical",
    warn_dir: "Warning when",
    warn_value: "Value",
    bad_dir: "Critical when",
    bad_value: "Value",
    above: "above",
    below: "below",
    state: "state is",
    tap_action: "Tap action",
    g_thresholds: "Thresholds",
    g_more: "More",
    h_alignment: "Spacer chips only work at Left: they push the following chips to the right",
    h_pulse: "A soft ring around chips with a warning; off with “reduce motion”",
    h_type: "Spacer: pushes the following chips to the right (at alignment Left only)",
    h_show_name: "In a row with two-line chips all chips take the same height",
    h_warn_value: "A number, an entity, or for “state is” e.g. on or open (several with commas)",
  },
};
const HELP = {
  alignment: "h_alignment",
  pulse: "h_pulse",
  type: "h_type",
  show_name: "h_show_name",
  warn_value: "h_warn_value",
  bad_value: "h_warn_value",
};

export const labelFor = (lang, name) => (LABELS[lang] || LABELS.en)[name] ?? name;
export const helperFor = (lang, name) => (HELP[name] ? (LABELS[lang] || LABELS.en)[HELP[name]] : undefined);

const options = (L, keys, prefix) => keys.map((k) => ({ value: k, label: L[`${prefix}${k}`] }));
const select = (L, keys, prefix) => ({ select: { mode: "dropdown", options: options(L, keys, prefix) } });
export const dirSelector = (L) => ({
  select: {
    mode: "dropdown",
    options: [
      { value: "above", label: L.above },
      { value: "below", label: L.below },
      { value: "state", label: L.state },
    ],
  },
});

/** Fields of one chip, as selectors by name: for the card's list dialog and (without type) the badge's form. */
export const chipSelectors = (lang, withType = true) => {
  const L = LABELS[lang] || LABELS.en;
  return {
    ...(withType ? { type: select(L, ["chip", "spacer"], "ty_") } : {}),
    entity: { entity: {} },
    name: { text: {} },
    icon: { icon: {} },
    color: { ui_color: {} },
    show_name: { boolean: {} },
    hide_state: { boolean: {} },
    unit: { text: {} },
    digits: { number: { min: 0, max: 6, step: 1, mode: "box" } },
    show: select(L, SHOWS, "sh_"),
    warn_dir: dirSelector(L),
    warn_value: { text: {} },
    bad_dir: dirSelector(L),
    bad_value: { text: {} },
    tap_action: { ui_action: {} },
  };
};

/** The card's form: row settings, then the chips as a sortable list edited in a dialog. */
export const cardSchema = (lang) => {
  const L = LABELS[lang] || LABELS.en;
  const fields = Object.fromEntries(
    Object.entries(chipSelectors(lang)).map(([name, selector]) => [
      name,
      { selector, label: labelFor(lang, name), description: helperFor(lang, name) },
    ]),
  );
  return [
    {
      type: "grid",
      name: "",
      schema: [
        { name: "alignment", selector: select(L, ALIGNMENTS, "al_") },
        { name: "overflow", selector: select(L, ["wrap", "scroll"], "ov_") },
      ],
    },
    { name: "pulse", selector: { boolean: {} } },
    {
      name: "chips",
      selector: { object: { multiple: true, label_field: "entity", description_field: "name", fields } },
    },
  ];
};

/** The badge's form: one chip, the rarer fields folded away. */
export const badgeSchema = (lang) => {
  const L = LABELS[lang] || LABELS.en;
  const s = chipSelectors(lang, false);
  const f = (name) => ({ name, selector: s[name] });
  const grid = (...schema) => ({ type: "grid", name: "", schema });
  return [
    f("entity"),
    grid(f("name"), { ...f("icon"), context: { icon_entity: "entity" } }),
    f("color"),
    grid(f("show_name"), f("hide_state")),
    f("show"),
    { name: "pulse", selector: { boolean: {} } },
    {
      type: "expandable",
      name: "",
      title: L.g_thresholds,
      flatten: true,
      schema: [grid(f("warn_dir"), f("warn_value")), grid(f("bad_dir"), f("bad_value"))],
    },
    {
      type: "expandable",
      name: "",
      title: L.g_more,
      flatten: true,
      schema: [grid(f("unit"), f("digits")), f("tap_action")],
    },
  ];
};

const filled = (v) => v !== undefined && v !== null && v !== "";

export const thresholdToForm = (th) => {
  if (!th || typeof th !== "object") return { dir: "above" };
  if (filled(th.state)) return { dir: "state", value: [].concat(th.state).join(", ") };
  if (th.below !== undefined) return { dir: "below", value: String(th.below) };
  if (th.above !== undefined) return { dir: "above", value: String(th.above) };
  return { dir: "above" };
};

/** Form value → threshold: a number, an entity id, or (for "state is") one state or a list. */
export const thresholdFromForm = (dir, value) => {
  if (!filled(value)) return undefined;
  const v = String(value).trim();
  if (dir === "state") {
    const list = v
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    return list.length ? { state: list.length === 1 ? list[0] : list } : undefined;
  }
  const n = Number(v.replace(",", "."));
  return { [dir === "below" ? "below" : "above"]: Number.isFinite(n) ? n : v };
};

const CHIP_KEYS = ["entity", "name", "icon", "color", "unit", "digits", "show", "tap_action"];
const CHIP_MANAGED = [...CHIP_KEYS, "type", "show_name", "show_state", "warn", "bad"];

/** One chip's config → flat form data. */
export const chipToForm = (chip = {}) => {
  if (chip.type === "spacer") return { type: "spacer" };
  const d = { type: "chip" };
  for (const k of CHIP_KEYS) if (chip[k] !== undefined) d[k] = chip[k];
  if (chip.show_name === true) d.show_name = true;
  if (chip.show_state === false) d.hide_state = true;
  for (const lv of ["warn", "bad"]) {
    const th = thresholdToForm(chip[lv]);
    d[`${lv}_dir`] = th.dir;
    if (th.value !== undefined) d[`${lv}_value`] = th.value;
  }
  return d;
};

/** Flat form data → one chip's config: empty fields and defaults dropped, keys of `base` the editor does not know kept. */
export const chipFromForm = (d = {}, base = {}) => {
  if (d.type === "spacer") return { type: "spacer" };
  const chip = {};
  for (const [k, v] of Object.entries(base)) if (!CHIP_MANAGED.includes(k)) chip[k] = v;
  for (const k of ["entity", "name", "icon", "color", "unit"]) if (filled(d[k])) chip[k] = d[k];
  if (filled(d.digits)) chip.digits = Number(d.digits);
  if (d.show_name === true) chip.show_name = true;
  if (d.hide_state === true) chip.show_state = false;
  if (filled(d.show) && d.show !== "always") chip.show = d.show;
  for (const lv of ["warn", "bad"]) {
    const th = thresholdFromForm(d[`${lv}_dir`], d[`${lv}_value`]);
    if (th) chip[lv] = th;
  }
  const defaultTap = chip.entity ? "more-info" : "none";
  if (d.tap_action?.action && d.tap_action.action !== defaultTap) chip.tap_action = d.tap_action;
  return chip;
};

/** Card config → form data. */
export const cardToForm = (config = {}) => ({
  alignment: config.alignment || "start",
  overflow: config.overflow || "wrap",
  pulse: config.pulse === true,
  chips: (config.chips || []).map(chipToForm),
});

/** Form data → card config, keeping keys the editor does not manage (and each chip's unknown keys, by position). */
export const cardFromForm = (d, base = {}) => {
  const config = {};
  for (const [k, v] of Object.entries(base))
    if (!["alignment", "overflow", "pulse", "chips"].includes(k)) config[k] = v;
  if (filled(d.alignment) && d.alignment !== "start") config.alignment = d.alignment;
  if (d.overflow === "scroll") config.overflow = "scroll";
  if (d.pulse === true) config.pulse = true;
  const old = base.chips || [];
  config.chips = (d.chips || []).map((c, i) => chipFromForm(c, old[i]));
  return config;
};

/** Badge config → form data, and back (pulse is the badge's own key). */
export const badgeToForm = (config = {}) => {
  const { type, ...d } = chipToForm(config);
  if (config.pulse === true) d.pulse = true;
  return d;
};
export const badgeFromForm = (d, base = {}) => {
  const out = chipFromForm(
    { ...d, type: "chip" },
    Object.fromEntries(Object.entries(base).filter(([k]) => k !== "pulse")),
  );
  if (d.pulse === true) out.pulse = true;
  return out;
};

/**
 * A small editor element around one ha-form: `toForm` / `fromForm` translate between YAML and the form. The schema is
 * renewed with the language and when `schemaKey(data)` changes. `toForm` also gets the form's last data, for choices
 * the config cannot hold yet.
 */
export class FormEditor extends HTMLElement {
  labelFor = labelFor;
  helperFor = helperFor;
  schemaKey = () => "";

  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._render();
  }

  _render() {
    if (!this._hass || !this._config) return;
    const lang = langOf(this._hass, this._config);
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => this.labelFor(langOf(this._hass, this._config), s.name);
      this._form.computeHelper = (s) => this.helperFor(langOf(this._hass, this._config), s.name);
      this._form.addEventListener("value-changed", (ev) => {
        ev.stopPropagation();
        const { type, ...rest } = this._config;
        this._last = ev.detail.value;
        this._config = { type, ...this.fromForm(ev.detail.value, rest) };
        this._render();
        this.dispatchEvent(
          new CustomEvent("config-changed", { detail: { config: this._config }, bubbles: true, composed: true }),
        );
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    const data = this.toForm(this._config, this._last);
    const key = JSON.stringify(data);
    if (key !== this._dataKey) {
      this._dataKey = key;
      this._form.data = data;
    }
    const schemaKey = `${lang}|${this.schemaKey(data)}`;
    if (schemaKey !== this._schemaKey) {
      this._schemaKey = schemaKey;
      this._form.schema = this.schema(lang, data);
    }
  }
}

export class ChipsCardEditor extends FormEditor {
  toForm = cardToForm;
  fromForm = cardFromForm;
  schema = cardSchema;
}

export class ChipBadgeEditor extends FormEditor {
  toForm = badgeToForm;
  fromForm = badgeFromForm;
  schema = badgeSchema;
}

if (typeof customElements !== "undefined") {
  if (!customElements.get("cards-kit-chips-editor")) customElements.define("cards-kit-chips-editor", ChipsCardEditor);
  if (!customElements.get("cards-kit-chip-badge-editor"))
    customElements.define("cards-kit-chip-badge-editor", ChipBadgeEditor);
}
