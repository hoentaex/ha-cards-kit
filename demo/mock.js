// Fake `hass` and demo sections for the demo page and the screenshots: Heizöl, Energie, a Proxmox node and trends.
const at = "2026-11-20T17:48:00Z";
const s = (entity_id, state, attributes = {}) => ({
  entity_id,
  state: String(state),
  attributes,
  last_changed: at,
  last_updated: at,
});

// Made-up history for the trend lines: a curve per entity that ends in the current state, one point every 10 minutes.
const HOUR = 3_600_000;
const hourOf = (t) => new Date(t).getHours() + new Date(t).getMinutes() / 60;
const wobble = (t, seed) => Math.sin(t / 600_000 + seed) * Math.sin(t / 1_700_000 + seed * 3);
const CURVES = {
  "sensor.aussentemperatur": (t) => 5.5 + 4.3 * Math.sin(((hourOf(t) - 9) / 24) * 2 * Math.PI) + 0.3 * wobble(t, 1),
  "sensor.hausverbrauch": (t) => {
    const h = hourOf(t);
    return 380 + 160 * Math.abs(wobble(t, 2)) + (h > 6.5 && h < 8 ? 900 : 0) + (h > 17.5 && h < 20.5 ? 700 : 0);
  },
  "sensor.strompreis": (t) => {
    const h = Math.floor(hourOf(t));
    return 0.22 + 0.06 * Math.max(0, Math.sin(((h - 5) / 24) * 2 * Math.PI)) + (h >= 17 && h <= 20 ? 0.07 : 0);
  },
  "sensor.speicher_soc": (t) => {
    const h = hourOf(t);
    return Math.max(15, Math.min(100, 25 + 70 * Math.max(0, Math.sin(((h - 9) / 10) * Math.PI)) - (h > 19 ? 8 : 0)));
  },
};
function fakeHistory(states) {
  return {
    subscribeMessage(callback, msg) {
      const id = msg.entity_ids[0];
      const curve = CURVES[id];
      const st = states[id];
      if (curve && st) {
        const now = Date.now();
        const end = Number(st.state);
        const shift = Number.isFinite(end) ? end - curve(now) : 0;
        const list = [];
        for (let t = Date.parse(msg.start_time) - HOUR; t < now; t += 600_000)
          list.push({ s: String(Number((curve(t) + shift).toFixed(3))), lu: t / 1000 });
        list.push({ s: st.state, lu: now / 1000 });
        setTimeout(() => callback({ states: { [id]: list } }), 0);
      }
      return Promise.resolve(() => {});
    },
  };
}

// Sensors of the animation section: [unit, device class, icon, name, lowest, highest, decimals]; the demo's slider
// moves them between the two.
const MOTION = {
  "sensor.motion_pv": ["kW", "power", "mdi:solar-power", "PV jetzt", 0, 9.4, 2],
  "sensor.motion_ertrag": ["kWh", "energy", "mdi:flash", "PV heute", 0, 31, 1],
  "sensor.motion_netz": ["kW", "power", "mdi:transmission-tower", "Netz", 3.2, -5.2, 2],
  "sensor.motion_speicher": ["%", "battery", "mdi:battery", "Speicher", 8, 96, 0],
  "sensor.motion_oel": ["L", "volume_storage", "mdi:storage-tank", "Heizöl", 350, 2800, 0],
  "sensor.motion_aussen": ["°C", "temperature", "mdi:thermometer", "Außen", -9, 33, 1],
  "sensor.motion_feuchte": ["%", "humidity", "mdi:water", "Bad", 34, 78, 0],
  "sensor.motion_co2": ["ppm", "carbon_dioxide", "mdi:leaf", "CO₂ Büro", 450, 1900, 0],
  "sensor.motion_pm25": ["µg/m³", "pm25", "mdi:leaf", "Feinstaub", 2, 60, 0],
  "sensor.motion_wind": ["km/h", "wind_speed", "mdi:leaf", "Wind", 0, 72, 0],
  "sensor.motion_regen": ["mm/h", "precipitation_intensity", "mdi:water", "Regen", 0, 9, 1],
  "sensor.motion_cpu": ["%", undefined, "mdi:chip", "CPU", 4, 97, 0],
};

export function makeHass({ lang = "de", cpuOff = false, level = 0.62 } = {}) {
  const list = [
    s("sensor.heizoel_fuellstand", 1840, {
      unit_of_measurement: "L",
      friendly_name: "Heizöl Füllstand",
      icon: "mdi:storage-tank",
      reichweite_tage: 132,
    }),
    s("sensor.heizoel_reserve", 500, { unit_of_measurement: "L" }),
    s("sensor.heizoel_tank", 3000, { unit_of_measurement: "L" }),
    s("sensor.heizoel_verbrauch_30d", 142, { unit_of_measurement: "L", icon: "mdi:water", schnitt: "4,7 L/Tag" }),
    s("sensor.heizoel_preis", 98.4, {
      unit_of_measurement: "€/100 L",
      device_class: "monetary",
      icon: "mdi:currency-eur",
      trend: "fallend",
    }),
    s("sensor.heizoel_letzte_lieferung", "2026-09-12", { icon: "mdi:truck", menge: "2.100 L" }),
    s("sensor.pv_leistung", 3.42, {
      unit_of_measurement: "kW",
      device_class: "power",
      icon: "mdi:solar-power",
      peak_heute: "4,9 kW",
    }),
    s("sensor.hausverbrauch", 640, { unit_of_measurement: "W", device_class: "power", icon: "mdi:home" }),
    s("sensor.netzbezug_heute", 6.84, {
      unit_of_measurement: "kWh",
      device_class: "energy",
      icon: "mdi:transmission-tower",
    }),
    s("sensor.einspeisung_heute", 12.3, { unit_of_measurement: "kWh", device_class: "energy", icon: "mdi:upload" }),
    s("sensor.autarkie_heute", 83, { unit_of_measurement: "%", icon: "mdi:leaf" }),
    s("sensor.pve_cpu", cpuOff ? "unavailable" : 23.4, {
      unit_of_measurement: "%",
      friendly_name: "CPU",
      icon: "mdi:chip",
      kerne: 8,
    }),
    s("sensor.pve_ram", 61.2, { unit_of_measurement: "%", icon: "mdi:chip", belegt: "19,6 / 32 GB" }),
    s("sensor.pve_storage", 87.5, { unit_of_measurement: "%", icon: "mdi:storage-tank", frei: "117 GB" }),
    s("sensor.pve_vms", 7, { icon: "mdi:server", gesamt: 9 }),
    s("sensor.pve_updates", 3, { icon: "mdi:update" }),
    s("sensor.gateway_cpu", cpuOff ? 91 : 23, {
      unit_of_measurement: "%",
      friendly_name: "CPU",
      icon: "mdi:chip",
      kerne: 4,
    }),
    s("sensor.gateway_ram", 61, { unit_of_measurement: "%", friendly_name: "RAM", icon: "mdi:memory" }),
    s("sensor.gateway_temperatur", cpuOff ? 74 : 48, {
      unit_of_measurement: "°C",
      friendly_name: "Temperatur",
      device_class: "temperature",
      icon: "mdi:thermometer",
    }),
    s("sensor.pve_01_cpu", 14, { unit_of_measurement: "%", friendly_name: "CPU", icon: "mdi:chip" }),
    s("sensor.pve_01_ram", cpuOff ? 96 : 59, { unit_of_measurement: "%", friendly_name: "RAM", icon: "mdi:memory" }),
    s("sensor.pve_01_disk", 18, { unit_of_measurement: "%", friendly_name: "Disk", icon: "mdi:harddisk" }),
    s("sensor.pve_02_cpu", 1, { unit_of_measurement: "%", friendly_name: "CPU", icon: "mdi:chip" }),
    s("sensor.pve_02_ram", 28, { unit_of_measurement: "%", friendly_name: "RAM", icon: "mdi:memory" }),
    s("sensor.pve_02_disk", cpuOff ? "unavailable" : 1, {
      unit_of_measurement: "%",
      friendly_name: "Disk",
      icon: "mdi:harddisk",
    }),
    s("sensor.speicher_soc", cpuOff ? 12 : 76, {
      unit_of_measurement: "%",
      friendly_name: "Speicher",
      device_class: "battery",
      icon: "mdi:battery",
      reichweite: "bis 06:40",
    }),
    s("sensor.speicher_reserve", 20, { unit_of_measurement: "%" }),
    s("sensor.aussentemperatur", 4.3, {
      unit_of_measurement: "°C",
      friendly_name: "Außen",
      device_class: "temperature",
      icon: "mdi:thermometer",
      min_max: "1,2 / 9,8 °C",
    }),
    s("sensor.strompreis", cpuOff ? 0.342 : 0.268, {
      unit_of_measurement: "€/kWh",
      friendly_name: "Strompreis",
      device_class: "monetary",
      icon: "mdi:currency-eur",
    }),
    // Chips: the Störfall switch opens the windows (a chip shown only then) and drains the battery.
    s("weather.home", "partlycloudy", {
      friendly_name: lang === "de" ? "Wetter" : "Weather",
      icon: "mdi:weather-partly-cloudy",
      temperature: 4.3,
      temperature_unit: "°C",
    }),
    s("sensor.personen_zuhause", 2, {
      friendly_name: lang === "de" ? "Zuhause" : "Home",
      icon: "mdi:account-multiple",
    }),
    s("binary_sensor.fenster", cpuOff ? "on" : "off", {
      friendly_name: lang === "de" ? "Fenster" : "Windows",
      device_class: "window",
      icon: "mdi:window-open-variant",
    }),
    s("sensor.waschmaschine", lang === "de" ? "fertig" : "done", {
      friendly_name: lang === "de" ? "Waschmaschine" : "Washer",
      icon: "mdi:washing-machine",
    }),
    s("light.flur", "off", { friendly_name: lang === "de" ? "Flur" : "Hall", icon: "mdi:lightbulb-outline" }),
    s("lock.haustuer", "locked", { friendly_name: lang === "de" ? "Haustür" : "Front door", icon: "mdi:lock" }),
    s("alarm_control_panel.haus", "armed_home", { friendly_name: "Alarm", icon: "mdi:shield-home" }),
    s("sensor.muell", lang === "de" ? "Gelb morgen" : "Recycling tomorrow", {
      friendly_name: lang === "de" ? "Müll" : "Bins",
      icon: "mdi:trash-can",
    }),
    s("sensor.auto_laden", cpuOff ? "unavailable" : 64, {
      unit_of_measurement: "%",
      device_class: "battery",
      friendly_name: lang === "de" ? "Auto" : "Car",
      icon: "mdi:car-electric",
    }),
    // Buttons
    s("light.wohnzimmer", "on", { friendly_name: lang === "de" ? "Wohnzimmer" : "Living room", brightness: 179 }),
    s("switch.lichterkette", "off", { friendly_name: lang === "de" ? "Lichterkette" : "Fairy lights" }),
    s("fan.bad", "on", { friendly_name: lang === "de" ? "Lüfter" : "Fan", percentage: 66 }),
    s("switch.sauger", cpuOff ? "unavailable" : "off", { friendly_name: lang === "de" ? "Sauger" : "Vacuum" }),
    s("sensor.vorlauf", 42, { friendly_name: "Heizung", unit_of_measurement: "°C", device_class: "temperature" }),
    s("cover.garage", "closed", { friendly_name: lang === "de" ? "Garagentor" : "Garage door" }),
    s("button.neustart", "unknown", { friendly_name: lang === "de" ? "Neustart" : "Restart" }),
    s("input_select.modus", "Film", { friendly_name: "Modus" }),
    // Link buttons with checks: the Störfall switch takes the gateway down, slows the internet and loses the meter.
    s("sensor.gateway_status", cpuOff ? "down" : "up", { friendly_name: "Gateway" }),
    s("sensor.internet_ping", cpuOff ? 140 : 18, { friendly_name: "Ping", unit_of_measurement: "ms" }),
    s("sensor.heizmodus", cpuOff ? "Abwesend" : "Comfort", { friendly_name: "Heizmodus" }),
    s("binary_sensor.heizung_bereit", "on", { friendly_name: lang === "de" ? "Heizung" : "Heating" }),
    s("sensor.stromzaehler", cpuOff ? "unavailable" : 640, {
      friendly_name: lang === "de" ? "Zähler" : "Meter",
      unit_of_measurement: "W",
      device_class: "power",
    }),
    ...Object.entries(MOTION).map(([id, [unit, dc, icon, name, lo, hi, d]]) =>
      s(id, (lo + (hi - lo) * level).toFixed(d), {
        unit_of_measurement: unit,
        ...(dc ? { device_class: dc } : {}),
        icon,
        friendly_name: name,
      }),
    ),
  ];
  const states = Object.fromEntries(list.map((x) => [x.entity_id, x]));
  return {
    language: lang,
    locale: { language: lang },
    states,
    config: { components: ["history"] },
    connection: fakeHistory(states),
    entities: { "sensor.pv_leistung": { display_precision: 2 }, "sensor.heizoel_preis": { display_precision: 2 } },
    formatEntityState: (st) => {
      if (/^\d{4}-\d\d-\d\d$/.test(st.state))
        return new Date(`${st.state}T12:00:00Z`).toLocaleDateString(lang === "de" ? "de-DE" : "en-GB");
      // On/off as Home Assistant words them (a window is open or closed).
      const win = st.attributes?.device_class === "window";
      const words = {
        de: { on: win ? "offen" : "an", off: win ? "geschlossen" : "aus", closed: "geschlossen" },
        en: { on: win ? "open" : "on", off: win ? "closed" : "off" },
      };
      return words[lang]?.[st.state] ?? st.state;
    },
    themes: { darkMode: false },
  };
}

const tile = (entity, columns, rows, extra = {}) => ({ entity, grid_options: { columns, rows }, ...extra });

export const SECTIONS = [
  {
    title: "Heizöl",
    icon: "mdi:storage-tank",
    cards: [
      tile("sensor.heizoel_fuellstand", 8, 3, {
        name: "Füllstand",
        subline: { attribute: "reichweite_tage", prefix: "reicht noch ", suffix: " Tage" },
        bar: { max: "sensor.heizoel_tank", marker: "sensor.heizoel_reserve" },
        warn: { below: 800 },
        bad: { below: 500 },
      }),
      tile("sensor.heizoel_verbrauch_30d", 4, 3, { name: "30 Tage", subline: { attribute: "schnitt", prefix: "Ø " } }),
      tile("sensor.heizoel_preis", 6, 2, { name: "Preis", subline: { attribute: "trend", prefix: "Trend " } }),
      tile("sensor.heizoel_letzte_lieferung", 6, 2, { name: "Letzte Lieferung", subline: { attribute: "menge" } }),
    ],
  },
  {
    title: "Energie heute",
    icon: "mdi:flash",
    cards: [
      tile("sensor.pv_leistung", 6, 2, {
        name: "PV jetzt",
        subline: { attribute: "peak_heute", prefix: "Spitze heute " },
        bar: { max: 9.8 },
        color: "amber",
      }),
      tile("sensor.hausverbrauch", 6, 2, { name: "Verbrauch", subline: { last_changed: true } }),
      tile("sensor.netzbezug_heute", 4, 1, { name: "Netzbezug", color: "purple" }),
      tile("sensor.einspeisung_heute", 4, 1, { name: "Einspeisung", color: "green" }),
      tile("sensor.autarkie_heute", 4, 1, { name: "Autarkie", color: "green" }),
    ],
  },
  {
    title: "pve-01",
    icon: "mdi:server",
    cards: [
      tile("sensor.pve_cpu", 4, 2, {
        bar: { percent: true },
        subline: { attribute: "kerne", suffix: " Kerne" },
        warn: { above: 70 },
        bad: { above: 90 },
      }),
      tile("sensor.pve_ram", 4, 2, {
        name: "RAM",
        bar: { percent: true },
        subline: { attribute: "belegt" },
        warn: { above: 80 },
        bad: { above: 95 },
      }),
      tile("sensor.pve_storage", 4, 2, {
        name: "Storage",
        bar: { percent: true },
        subline: { attribute: "frei", suffix: " frei" },
        warn: { above: 80 },
        bad: { above: 95 },
      }),
      tile("sensor.pve_vms", 6, 1, { name: "VMs" }),
      tile("sensor.pve_updates", 6, 1, { name: "Updates", warn: { above: 0 } }),
    ],
  },
  {
    title: "Verlauf",
    icon: "mdi:flash",
    cards: [
      tile("sensor.aussentemperatur", 6, 2, { subline: { attribute: "min_max", prefix: "Min / Max " }, trend: true }),
      tile("sensor.hausverbrauch", 6, 2, { name: "Verbrauch", trend: { hours_to_show: 24, color: "teal" } }),
      tile("sensor.strompreis", 6, 3, {
        digits: 3,
        subline: "Ab 21 Uhr günstiger",
        warn: { above: 0.3 },
        trend: { hours_to_show: 24, color: "blue", detail: false },
      }),
      tile("sensor.speicher_soc", 6, 3, {
        name: "Speicher",
        subline: { attribute: "reichweite", prefix: "reicht " },
        trend: { hours_to_show: 24, color: "green" },
      }),
    ],
  },
];

const gauge = (entity, columns, rows, extra = {}) => ({
  type: "cards-kit-gauge-tile",
  entity,
  grid_options: { columns, rows },
  ...extra,
});
const cpu = { warn: { above: 70 }, bad: { above: 90 } };
const mem = { warn: { above: 80 }, bad: { above: 95 } };

export const GAUGE_SECTIONS = [
  {
    title: "System",
    icon: "mdi:thermometer",
    cards: [
      gauge("sensor.gateway_cpu", 4, 2, cpu),
      gauge("sensor.gateway_ram", 4, 2, mem),
      gauge("sensor.gateway_temperatur", 4, 2, { max: 100, warn: { above: 70 }, bad: { above: 85 } }),
    ],
  },
  {
    title: "pve-01",
    icon: "mdi:server",
    cards: [
      gauge("sensor.pve_01_cpu", 4, 1, { layout: "compact", ...cpu }),
      gauge("sensor.pve_01_ram", 4, 1, { layout: "compact", ...mem }),
      gauge("sensor.pve_01_disk", 4, 1, { layout: "compact", ...mem }),
    ],
  },
  {
    title: "pve-02",
    icon: "mdi:server",
    cards: [
      gauge("sensor.pve_02_cpu", 4, 1, { layout: "compact", ...cpu }),
      gauge("sensor.pve_02_ram", 4, 1, { layout: "compact", ...mem }),
      gauge("sensor.pve_02_disk", 4, 1, { layout: "compact", ...mem }),
    ],
  },
  {
    title: "Energie heute",
    icon: "mdi:flash",
    cards: [
      gauge("sensor.autarkie_heute", 6, 3, { name: "Autarkie", color: "green" }),
      gauge("sensor.speicher_soc", 6, 3, {
        marker: "sensor.speicher_reserve",
        subline: { attribute: "reichweite", prefix: "reicht " },
        warn: { below: 30 },
        bad: { below: 15 },
      }),
    ],
  },
];

const move = { animation: { effect: "auto" } };
export const MOTION_SECTIONS = [
  {
    title: "Animation",
    icon: "mdi:flash",
    cards: [
      tile("sensor.motion_pv", 6, 2, { bar: { max: 10 }, subline: "Heute 14,8 kWh", ...move }),
      tile("sensor.motion_ertrag", 6, 2, { bar: { max: 35 }, subline: "Gestern 22,4 kWh", ...move }),
      tile("sensor.motion_speicher", 6, 2, { bar: { percent: true }, subline: "lädt", ...move }),
      tile("sensor.motion_oel", 6, 2, { bar: { max: 3000 }, color: "orange", warn: { below: 800 }, ...move }),
      tile("sensor.motion_aussen", 6, 2, { warn: { above: 30 }, ...move }),
      tile("sensor.motion_feuchte", 6, 2, { warn: { above: 70 }, ...move }),
      tile("sensor.motion_co2", 6, 2, { warn: { above: 1400 }, bad: { above: 1800 }, ...move }),
      tile("sensor.motion_pm25", 6, 2, { warn: { above: 35 }, ...move }),
      tile("sensor.motion_regen", 6, 2, { color: "blue", ...move }),
      tile("sensor.motion_wind", 6, 2, { color: "teal", ...move }),
      tile("sensor.motion_netz", 6, 1, { color: "purple", ...move }),
      gauge("sensor.motion_speicher", 6, 1, { layout: "compact", ...move }),
      gauge("sensor.motion_cpu", 4, 2, { ...cpu, ...move }),
      gauge("sensor.motion_feuchte", 4, 2, move),
      gauge("sensor.motion_pv", 4, 2, { max: 10, ...move }),
    ],
  },
];

// Chips: the view's header row, a section with chips over tiles, the four alignments and single chips as badges.
const HEAD_CHIPS = [
  { entity: "weather.home" },
  { entity: "sensor.personen_zuhause" },
  { entity: "sensor.strompreis", show_name: true, digits: 2, warn: { above: 0.3 } },
  { entity: "sensor.pv_leistung", digits: 1 },
  { entity: "binary_sensor.fenster", show_name: true, show: "active", warn: { state: "on" } },
  { type: "spacer" },
  { icon: "mdi:dots-vertical", tap_action: { action: "navigate", navigation_path: "/lovelace/menu" } },
];
const ALIGN_CHIPS = [
  { entity: "weather.home" },
  { entity: "sensor.speicher_soc", bad: { below: 15 } },
  { entity: "light.flur" },
  { entity: "lock.haustuer", show_state: false },
];
const row = (chips, extra = {}) => ({
  type: "cards-kit-chips",
  chips,
  pulse: true,
  grid_options: { columns: 12 },
  ...extra,
});
export const CHIP_SECTIONS = [
  { kind: "header", title: "Kopfzeile der Ansicht", card: row(HEAD_CHIPS) },
  {
    kind: "section",
    title: "Energie",
    icon: "mdi:flash",
    cards: [
      row([
        { entity: "sensor.hausverbrauch" },
        { entity: "sensor.speicher_soc", bad: { below: 15 } },
        { entity: "sensor.auto_laden", show_name: true },
        { entity: "sensor.waschmaschine" },
        { entity: "alarm_control_panel.haus", show_state: false },
      ]),
      tile("sensor.pv_leistung", 6, 2, { name: "PV", subline: { attribute: "peak_heute", prefix: "Peak " } }),
      tile("sensor.strompreis", 6, 2, { color: "teal", digits: 3, warn: { above: 0.3 } }),
    ],
  },
  {
    kind: "align",
    title: "Ausrichtung",
    rows: ["start", "center", "end", "justify"].map((alignment) => row(ALIGN_CHIPS, { alignment })),
  },
  {
    kind: "badges",
    title: "Badges",
    badges: [
      { type: "cards-kit-chip-badge", entity: "weather.home" },
      {
        type: "cards-kit-chip-badge",
        entity: "sensor.strompreis",
        show_name: true,
        digits: 2,
        warn: { above: 0.3 },
        pulse: true,
      },
      { type: "cards-kit-chip-badge", entity: "sensor.muell", show_name: true },
      {
        type: "cards-kit-chip-badge",
        entity: "binary_sensor.fenster",
        show: "active",
        warn: { state: "on" },
        pulse: true,
      },
      { type: "cards-kit-chip-badge", entity: "lock.haustuer", show_state: false },
    ],
  },
];

// Buttons: switches, links next to a KPI tile (same type scale), bars and buttons that must be held.
const btn = (columns, rows, config) => ({ type: "cards-kit-button", grid_options: { columns, rows }, ...config });
const bar = (items, extra = {}) => ({
  type: "cards-kit-button-bar",
  items,
  grid_options: { columns: 12, rows: 1 },
  ...extra,
});
const go = (navigation_path) => ({ tap_action: { action: "navigate", navigation_path } });
const mode = (state, icon, color) => ({ entity: "input_select.modus", state, icon, color });

// Link buttons with checks, once with the band and once with the changed motif, next to real tiles.
const status = (columns, rows, extra) => [
  btn(columns, rows, {
    entity: "sensor.heizmodus",
    name: "Wohnung",
    icon: "mdi:sofa",
    color: "orange",
    checks: [{ entity: "sensor.heizmodus", hint: { state: "Abwesend" }, text: "Abgesenkt" }],
    ...go("/haus/heizung"),
    ...extra,
  }),
  btn(columns, rows, {
    name: "Netzwerk",
    icon: "mdi:server",
    color: "purple",
    checks: [
      { entity: "sensor.internet_ping", warn: { above: 100 }, text: "Internet langsam" },
      { entity: "sensor.gateway_status", ok: "up", text: "Gateway offline" },
    ],
    ...go("/haus/netzwerk"),
    ...extra,
  }),
  btn(columns, rows, {
    name: "Keller",
    icon: "mdi:fire",
    color: "teal",
    checks: [{ entity: "binary_sensor.heizung_bereit", ok: "on", text: "Heizung aus" }],
    ...go("/haus/keller"),
    ...extra,
  }),
  btn(columns, rows, {
    entity: "sensor.stromzaehler",
    name: "Strom",
    icon: "mdi:flash",
    checks: [{ entity: "sensor.stromzaehler", bad: { below: 1 }, text: "Kein Strom" }],
    ...go("/haus/strom"),
    ...extra,
  }),
];
const beside = (rows, type) =>
  tile("sensor.gateway_cpu", 6, rows, { name: "CPU", warn: { above: 70 }, bad: { above: 90 }, ...type });
export const STATUS_SECTIONS = [
  {
    title: "Status: Meldeband",
    icon: "mdi:shield-home",
    cards: [
      ...status(3, 2, { pulse: true }),
      status(6, 2, {})[1],
      beside(2, { bar: { percent: true } }),
      status(6, 1, {})[1],
      beside(1, { type: "cards-kit-gauge-tile", layout: "compact" }),
    ],
  },
  {
    title: "Status: Motivwechsel",
    icon: "mdi:shield-home",
    cards: [...status(3, 2, { alert: "motif" }), ...status(6, 2, { alert: "motif" }).filter((_, i) => i % 2)],
  },
];
export const BUTTON_SECTIONS = [
  {
    title: "Schalten",
    icon: "mdi:flash",
    cards: [
      btn(3, 2, { entity: "light.wohnzimmer", icon: "mdi:sofa" }),
      btn(3, 2, { entity: "switch.lichterkette", icon: "mdi:string-lights", color: "orange" }),
      btn(3, 2, { entity: "fan.bad", icon: "mdi:fan", color: "teal", active: "icon" }),
      btn(3, 2, { entity: "switch.sauger", icon: "mdi:robot-vacuum", color: "blue" }),
    ],
  },
  {
    title: "Verlinken",
    icon: "mdi:view-dashboard",
    cards: [
      tile("sensor.hausverbrauch", 6, 2, { name: "Verbrauch", subline: "KPI-Kachel", color: "teal" }),
      btn(6, 2, {
        entity: "sensor.pv_leistung",
        name: "Energie",
        icon: "mdi:flash",
        digits: 1,
        subline: "vom Dach",
        ...go("/haus/energie"),
      }),
      btn(6, 2, {
        entity: "sensor.vorlauf",
        icon: "mdi:fire",
        color: "orange",
        subline: "Vorlauf",
        ...go("/haus/heizung"),
      }),
      btn(6, 2, { name: "Kameras", icon: "mdi:cctv", color: "teal", ...go("/haus/kameras") }),
      tile("sensor.netzbezug_heute", 6, 1, { name: "KPI-Kachel", color: "blue" }),
      btn(6, 1, { entity: "sensor.pve_vms", name: "Server", unit: "VMs", color: "purple", ...go("/haus/server") }),
    ],
  },
  {
    title: "Leisten und Halten",
    icon: "mdi:view-dashboard",
    cards: [
      bar([
        mode("Tag", "mdi:white-balance-sunny", "amber"),
        mode("Kochen", "mdi:silverware-fork-knife", "orange"),
        mode("Film", "mdi:movie-open", "purple"),
        mode("Nacht", "mdi:weather-night", "indigo"),
      ]),
      bar([
        { name: "Start", icon: "mdi:home", ...go("/demo") },
        { name: "Energie", icon: "mdi:flash", ...go("/haus/energie") },
        { name: "Heizung", icon: "mdi:fire", ...go("/haus/heizung") },
        { name: "Heizöl", icon: "mdi:storage-tank", ...go("/haus/heizoel") },
        { name: "Server", icon: "mdi:server", ...go("/haus/server") },
      ]),
      btn(6, 1, { entity: "cover.garage", icon: "mdi:garage", color: "amber", hold: true }),
      btn(6, 1, { entity: "button.neustart", icon: "mdi:restart", color: "red", hold: true }),
    ],
  },
];
