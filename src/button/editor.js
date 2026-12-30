// Visual editors (ha-form) of the button and the button bar. Sub line fields map like the KPI tile's. Keys the editors
// do not know (grid_options, visibility, …) are kept.
import { dirSelector, FormEditor, labelFor as chipLabel, thresholdFromForm, thresholdToForm } from "../chips/editor.js";
import { ALERTS, LEVELS } from "./checks.js";
import {
  fromFormData as kpiFromForm,
  helperFor as kpiHelper,
  labelFor as kpiLabel,
  toFormData as kpiToForm,
} from "../kpi-tile/editor.js";
import { defaultTap, lookOf } from "./button.js";

const LABELS = {
  de: {
    look: "Aussehen",
    look_switch: "Schalter – die ganze Kachel schaltet",
    look_link: "Link – führt auf eine Seite",
    active: "Eingeschaltet",
    act_fill: "Volle Farbe",
    act_icon: "Nur das Icon farbig",
    hold: "Zum Auslösen halten",
    hide_state: "Ohne Wert (nur Name)",
    g_value: "Wert",
    items: "Einträge",
    state: "Option",
    g_checks: "Prüfungen",
    checks: "Prüfungen",
    alert: "Bei einem Problem",
    al_band: "Meldeband – Grund unten im Button",
    al_motif: "Motivwechsel – Warnzeichen statt Motiv",
    pulse: "Pulsieren bei kritisch",
    ck_text: "Text bei einem Problem",
    ck_ok: "In Ordnung bei Zustand",
    ck_level: "Sonst",
    lv_hint: "Hinweis",
    lv_warn: "Warnung",
    lv_bad: "Kritisch",
    hint_dir: "Hinweis wenn",
    h_checks: "Die schlimmste Meldung wird gezeigt; „nicht verfügbar“ gilt immer als Warnung",
    h_pulse: "Ein sanfter Ring um den Button; aus bei „Bewegung reduzieren“",
    h_ck_text: "Kurz halten, z. B. „Gateway offline“; leer: Name der Entity",
    h_ck_ok: "z. B. on oder up (mehrere mit Komma); jeder andere Zustand ist ein Problem",
    h_ck_value: "Zahl, Entity oder bei „Zustand ist“ z. B. off (mehrere mit Komma)",
    h_look: "Größe im Layout-Tab: ab 2 Reihen groß, bei 1 Reihe kompakt",
    h_hold: "Löst erst nach 1 Sekunde Halten aus, z. B. für Garagentor oder Neustart",
    h_tap_action: "Schlösser und Tore schalten ohne eigene Aktion nur zusammen mit „Zum Auslösen halten“",
    h_items: "Seiten, Szenen, Optionen einer Auswahl oder Schalter; der aktive Eintrag ist markiert",
    h_state: "Nur bei einer Auswahl (input_select): diese Option wählen",
  },
  en: {
    look: "Look",
    look_switch: "Switch – the whole tile switches",
    look_link: "Link – leads to a page",
    active: "When on",
    act_fill: "Full color",
    act_icon: "Only the icon in color",
    hold: "Hold to run",
    hide_state: "Without value (name only)",
    g_value: "Value",
    items: "Entries",
    state: "Option",
    g_checks: "Checks",
    checks: "Checks",
    alert: "On a problem",
    al_band: "Band – the reason at the bottom",
    al_motif: "Motif – a warning sign in place of the motif",
    pulse: "Pulse when critical",
    ck_text: "Text on a problem",
    ck_ok: "Fine when the state is",
    ck_level: "Else",
    lv_hint: "Hint",
    lv_warn: "Warning",
    lv_bad: "Critical",
    hint_dir: "Hint when",
    h_checks: "The worst one is shown; “unavailable” always counts as a warning",
    h_pulse: "A soft ring around the button; off with “reduce motion”",
    h_ck_text: "Keep it short, e.g. “Gateway offline”; empty: the entity's name",
    h_ck_ok: "e.g. on or up (several with commas); any other state is a problem",
    h_ck_value: "A number, an entity, or for “state is” e.g. off (several with commas)",
    h_look: "Size in the Layout tab: large from 2 rows, compact at 1 row",
    h_hold: "Only runs after being held for 1 second, e.g. for a garage door or a restart",
    h_tap_action: "Locks and gates without an own action only switch together with “Hold to run”",
    h_items: "Pages, scenes, options of a select or switches; the active entry is marked",
    h_state: "Only for a select (input_select): choose this option",
  },
};
const HELPERS = {
  look: "h_look",
  hold: "h_hold",
  tap_action: "h_tap_action",
  items: "h_items",
  state: "h_state",
  checks: "h_checks",
  pulse: "h_pulse",
};
const L = (lang) => LABELS[lang] || LABELS.en;

export const labelFor = (lang, name) => L(lang)[name] ?? kpiLabel(lang, name);
export const helperFor = (lang, name) =>
  HELPERS[name]
    ? L(lang)[HELPERS[name]]
    : name === "subline_type" || name === "unit"
      ? kpiHelper(lang, name)
      : undefined;

const filled = (v) => v !== undefined && v !== null && v !== "";
const grid = (...schema) => ({ type: "grid", name: "", schema });
const group = (title, schema) => ({ type: "expandable", name: "", title, flatten: true, schema });
const text = (name) => ({ name, selector: { text: {} } });
const bool = (name) => ({ name, selector: { boolean: {} } });
const select = (name, options, mode = "dropdown") => ({ name, selector: { select: { mode, options } } });

/** One check in the list dialog: what is fine, else thresholds per level. */
const checksField = (lang) => {
  const T = L(lang);
  const dir = dirSelector({
    above: chipLabel(lang, "above"),
    below: chipLabel(lang, "below"),
    state: chipLabel(lang, "state"),
  });
  const levels = { select: { mode: "dropdown", options: LEVELS.map((v) => ({ value: v, label: T[`lv_${v}`] })) } };
  const fields = {
    entity: { selector: { entity: {} }, label: labelFor(lang, "entity") },
    text: { selector: { text: {} }, label: T.ck_text, description: T.h_ck_text },
    ok: { selector: { text: {} }, label: T.ck_ok, description: T.h_ck_ok },
    level: { selector: levels, label: T.ck_level },
  };
  for (const lv of [...LEVELS].reverse()) {
    fields[`${lv}_dir`] = { selector: dir, label: lv === "hint" ? T.hint_dir : chipLabel(lang, `${lv}_dir`) };
    fields[`${lv}_value`] = { selector: { text: {} }, label: chipLabel(lang, "warn_value"), description: T.h_ck_value };
  }
  return {
    name: "checks",
    selector: { object: { multiple: true, label_field: "entity", description_field: "text", fields } },
  };
};

const CHECK_KEYS = ["entity", "text", "ok", "level", ...LEVELS];

/** One check → flat form data, and back (defaults and empty fields dropped, unknown keys of `base` kept). */
export const checkToForm = (c = {}) => {
  const d = { level: LEVELS.includes(c?.level) ? c.level : "bad" };
  for (const k of ["entity", "text"]) if (filled(c?.[k])) d[k] = c[k];
  if (filled(c?.ok)) d.ok = [].concat(c.ok).join(", ");
  for (const lv of LEVELS) {
    const th = thresholdToForm(c?.[lv]);
    d[`${lv}_dir`] = th.dir;
    if (th.value !== undefined) d[`${lv}_value`] = th.value;
  }
  return d;
};
export const checkFromForm = (d = {}, base = {}) => {
  const c = Object.fromEntries(Object.entries(base || {}).filter(([k]) => !CHECK_KEYS.includes(k)));
  for (const k of ["entity", "text"]) if (filled(d[k])) c[k] = d[k];
  const ok = thresholdFromForm("state", d.ok)?.state;
  if (filled(ok)) c.ok = ok;
  if (filled(ok) && filled(d.level) && d.level !== "bad") c.level = d.level;
  for (const lv of LEVELS) {
    const th = thresholdFromForm(d[`${lv}_dir`], d[`${lv}_value`]);
    if (th) c[lv] = th;
  }
  return c;
};

export const buttonSchema = (lang, data = {}) => {
  const K = (n) => kpiLabel(lang, n);
  const link = data.look === "link";
  const sl = data.subline_type || "none";
  const subline = [
    select(
      "subline_type",
      ["none", "text", "attribute", "entity", "changed"].map((v) => ({ value: v, label: K(`sl_${v}`) })),
    ),
  ];
  if (sl === "text") subline.push(text("subline_text"));
  if (sl === "attribute")
    subline.push({ name: "subline_attribute", selector: { attribute: {} }, context: { filter_entity: "entity" } });
  if (sl === "entity") subline.push({ name: "subline_entity", selector: { entity: {} } });
  if (["attribute", "entity", "changed"].includes(sl))
    subline.push(grid(text("subline_prefix"), text("subline_suffix")));
  const default_action = defaultTap({ ...data, tap_action: undefined }).action;
  return [
    select(
      "look",
      ["switch", "link"].map((v) => ({ value: v, label: L(lang)[`look_${v}`] })),
      "list",
    ),
    { name: "entity", selector: { entity: {} } },
    grid(text("name"), { name: "icon", selector: { icon: {} }, context: { icon_entity: "entity" } }),
    { name: "color", selector: { ui_color: {} } },
    ...(link
      ? []
      : [
          select(
            "active",
            ["fill", "icon"].map((v) => ({ value: v, label: L(lang)[`act_${v}`] })),
          ),
        ]),
    { name: "tap_action", selector: { ui_action: { default_action } } },
    bool("hold"),
    group(L(lang).g_value, [
      bool("hide_state"),
      grid(text("unit"), { name: "digits", selector: { number: { min: 0, max: 6, step: 1, mode: "box" } } }),
    ]),
    ...(link
      ? [
          group(K("g_subline"), subline),
          group(L(lang).g_checks, [
            checksField(lang),
            select(
              "alert",
              ALERTS.map((v) => ({ value: v, label: L(lang)[`al_${v}`] })),
            ),
            bool("pulse"),
          ]),
        ]
      : []),
  ];
};

const BUTTON_KEYS = ["look", "active", "hold", "show_state", "checks", "alert", "pulse"];

/** Button config → flat form data. `last`: a sub line source chosen while its field is still empty. */
export const buttonToForm = (config = {}, last) => {
  const { subline_type, ...rest } = kpiToForm({ ...config, animation: undefined });
  const keep = ["entity", "name", "icon", "unit", "digits", "color", "tap_action"];
  const d = Object.fromEntries(Object.entries(rest).filter(([k]) => keep.includes(k) || k.startsWith("subline_")));
  d.subline_type = !config.subline && last?.subline_type ? last.subline_type : subline_type;
  d.look = lookOf(config);
  d.active = config.active === "icon" ? "icon" : "fill";
  d.hold = config.hold === true;
  d.hide_state = config.show_state === false;
  d.checks = (Array.isArray(config.checks) ? config.checks : []).map(checkToForm);
  d.alert = ALERTS.includes(config.alert) ? config.alert : ALERTS[0];
  d.pulse = config.pulse === true;
  return d;
};

/** Flat form data → button config: defaults dropped, `look` only when the action does not already say it. */
export const buttonFromForm = (d, base = {}) => {
  const rest = Object.fromEntries(Object.entries(base).filter(([k]) => !BUTTON_KEYS.includes(k)));
  const config = kpiFromForm({ ...d, bar_type: "none", tap_action: undefined }, rest);
  if (d.look !== "link") delete config.subline;
  if (d.look !== "link" && d.active === "icon") config.active = "icon";
  if (d.look === "link") {
    if (d.checks?.length) config.checks = d.checks.map((c, i) => checkFromForm(c, base.checks?.[i]));
    if (filled(d.alert) && d.alert !== ALERTS[0]) config.alert = d.alert;
    if (d.pulse === true) config.pulse = true;
  }
  if (d.hold === true) config.hold = true;
  if (d.hide_state === true) config.show_state = false;
  if (d.tap_action?.action) config.tap_action = d.tap_action;
  if (filled(d.look) && d.look !== lookOf(config)) config.look = d.look;
  // An action that is the default anyway stays out of the YAML.
  if (config.tap_action && Object.keys(config.tap_action).length === 1) {
    const { tap_action, ...bare } = config;
    if (tap_action.action === defaultTap(bare).action) delete config.tap_action;
  }
  return config;
};

const ITEM_KEYS = ["name", "icon", "color", "entity", "state", "tap_action"];

export const barSchema = (lang) => {
  const selectors = {
    name: { text: {} },
    icon: { icon: {} },
    color: { ui_color: {} },
    tap_action: { ui_action: {} },
    entity: { entity: {} },
    state: { text: {} },
  };
  const fields = Object.fromEntries(
    Object.entries(selectors).map(([name, selector]) => [
      name,
      {
        selector,
        label: labelFor(lang, name),
        ...(name === "state" ? { description: helperFor(lang, name) } : {}),
      },
    ]),
  );
  return [
    { name: "color", selector: { ui_color: {} } },
    {
      name: "items",
      selector: { object: { multiple: true, label_field: "name", description_field: "entity", fields } },
    },
  ];
};

export const barToForm = (config = {}) => ({
  ...(filled(config.color) ? { color: config.color } : {}),
  items: (config.items || []).map((it) =>
    Object.fromEntries(ITEM_KEYS.filter((k) => filled(it?.[k])).map((k) => [k, it[k]])),
  ),
});

/** Form data → bar config; unknown keys of the card kept, those of an entry by position. */
export const barFromForm = (d, base = {}) => {
  const { color, items: old = [], ...config } = base;
  if (filled(d.color)) config.color = d.color;
  config.items = (d.items || []).map((it, i) => ({
    ...Object.fromEntries(Object.entries(old[i] || {}).filter(([k]) => !ITEM_KEYS.includes(k))),
    ...Object.fromEntries(ITEM_KEYS.filter((k) => filled(it[k])).map((k) => [k, it[k]])),
  }));
  return config;
};

export class ButtonCardEditor extends FormEditor {
  toForm = buttonToForm;
  fromForm = buttonFromForm;
  schema = buttonSchema;
  labelFor = labelFor;
  helperFor = helperFor;
  schemaKey = (d) => [d.look, d.subline_type, d.entity, d.hold].join("|");
}

export class ButtonBarCardEditor extends FormEditor {
  toForm = barToForm;
  fromForm = barFromForm;
  schema = barSchema;
  labelFor = labelFor;
  helperFor = helperFor;
}

if (typeof customElements !== "undefined") {
  if (!customElements.get("cards-kit-button-editor"))
    customElements.define("cards-kit-button-editor", ButtonCardEditor);
  if (!customElements.get("cards-kit-button-bar-editor"))
    customElements.define("cards-kit-button-bar-editor", ButtonBarCardEditor);
}
