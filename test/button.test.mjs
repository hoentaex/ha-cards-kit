import assert from "node:assert/strict";
import { test } from "node:test";

globalThis.HTMLElement ??= class {};
const { fmtSince } = await import("../src/button/checks.js");
const { buttonBand, buttonClass, buttonEntities, buttonLabel, computeButton, defaultTap, lookOf } = await import(
  "../src/button/button.js"
);
const { computeBar, matchPath } = await import("../src/button/bar.js");
const { barFromForm, barSchema, barToForm, buttonFromForm, buttonSchema, buttonToForm } = await import(
  "../src/button/editor.js"
);

const at = "2026-12-30T08:00:00Z";
const s = (entity_id, state, attributes = {}) => ({
  entity_id,
  state: String(state),
  attributes,
  last_changed: at,
  last_updated: at,
});
const hass = {
  language: "de",
  locale: { language: "de-DE" },
  states: Object.fromEntries(
    [
      s("light.wohnzimmer", "on", { friendly_name: "Wohnzimmer", brightness: 179 }),
      s("switch.kette", "off", { friendly_name: "Lichterkette" }),
      s("fan.bad", "on", { friendly_name: "Lüfter", percentage: 66 }),
      s("lock.tuer", "locked", { friendly_name: "Haustür" }),
      s("cover.garage", "closed", { friendly_name: "Garagentor" }),
      s("button.neustart", "unknown", { friendly_name: "Neustart" }),
      s("scene.film", "2026-12-30T07:00:00+00:00", { friendly_name: "Film" }),
      s("scene.nacht", "2026-12-29T22:00:00+00:00", { friendly_name: "Nacht" }),
      s("scene.neu", "unknown", { friendly_name: "Neu" }),
      s("switch.weg", "unavailable", { friendly_name: "Weg" }),
      s("sensor.vorlauf", "42", { friendly_name: "Vorlauf", unit_of_measurement: "°C" }),
      s("input_select.modus", "Kochen", { options: ["Tag", "Kochen"] }),
    ].map((x) => [x.entity_id, x]),
  ),
};
const nav = (navigation_path) => ({ action: "navigate", navigation_path });

test("look: link with a navigate or url action, else switch; the configured one wins", () => {
  assert.equal(lookOf({ entity: "light.wohnzimmer" }), "switch");
  assert.equal(lookOf({ tap_action: nav("/energie") }), "link");
  assert.equal(lookOf({ tap_action: { action: "url", url_path: "https://example.com" } }), "link");
  assert.equal(lookOf({ look: "switch", tap_action: nav("/energie") }), "switch");
});

test("switch: on with its brightness or speed, off without color", () => {
  const on = computeButton({ entity: "light.wohnzimmer" }, hass);
  assert.deepEqual([on.on, on.value, on.unit, on.color], [true, "70", "%", "var(--amber-color)"]);
  const fan = computeButton({ entity: "fan.bad" }, hass);
  assert.deepEqual([fan.value, fan.unit], ["66", "%"]);
  const off = computeButton({ entity: "switch.kette" }, hass);
  assert.deepEqual([off.on, off.off, off.value], [false, true, "off"]);
  assert.match(buttonClass(on), /\bon\b.*\bfill\b/);
  assert.match(buttonClass(computeButton({ entity: "light.wohnzimmer", active: "icon" }, hass)), /\bdot\b/);
});

test("default tap: harmless domains toggle, locks and covers only with hold", () => {
  assert.equal(defaultTap({ entity: "light.x" }).action, "toggle");
  assert.equal(defaultTap({ entity: "scene.x" }).action, "toggle");
  assert.equal(defaultTap({ entity: "lock.x" }).action, "more-info");
  assert.equal(defaultTap({ entity: "cover.x" }).action, "more-info");
  assert.equal(defaultTap({ entity: "cover.x", hold: true }).action, "toggle");
  assert.equal(defaultTap({ entity: "sensor.x" }).action, "more-info");
  assert.equal(defaultTap({ entity: "light.x", look: "link" }).action, "more-info");
  assert.equal(defaultTap({}).action, "none");
});

test("stateless entities: no value, never on, usable while unknown", () => {
  const b = computeButton({ entity: "button.neustart" }, hass);
  assert.deepEqual([b.na, b.on, b.off, b.value, b.act], [false, false, false, "", true]);
  assert.equal(computeButton({ entity: "button.neustart", hold: true }, hass).value, "1 s halten");
  assert.equal(computeButton({ entity: "cover.garage", hold: true }, hass).value, "closed");
});

test("missing or unavailable: a switch cannot be tapped, a link still leads on", () => {
  for (const entity of ["switch.weg", "switch.gibtsnicht"]) {
    const b = computeButton({ entity }, hass);
    assert.deepEqual([b.na, b.act], [true, false]);
    const l = computeButton({ entity, tap_action: nav("/x") }, hass);
    assert.deepEqual([l.look, l.na, l.act], ["link", true, true]);
  }
});

test("link: live value and sub line, or the name alone", () => {
  const l = computeButton(
    { entity: "sensor.vorlauf", name: "Heizung", subline: "Vorlauf", tap_action: nav("/heizung") },
    hass,
  );
  assert.deepEqual([l.name, l.value, l.unit, l.sub], ["Heizung", "42", "°C", "Vorlauf"]);
  const plain = computeButton({ name: "Kameras", icon: "mdi:cctv", tap_action: nav("/cams") }, hass);
  assert.deepEqual([plain.value, plain.act], ["", true]);
  assert.match(buttonClass(plain), /\bsolo\b/);
  assert.equal(computeButton({ entity: "sensor.vorlauf", show_state: false, tap_action: nav("/x") }, hass).value, "");
});

test("bar path: exact view first, else the dashboard it is in, never a similar name", () => {
  const paths = ["/haus", "/haus/energie", "/haus-alt"];
  assert.equal(matchPath(paths, "/haus/energie"), 1);
  assert.equal(matchPath(paths, "/haus/0"), 0);
  assert.equal(matchPath(paths, "/haus-alt/0"), 2);
  assert.equal(matchPath(["/haus/energie/?a=1"], "/haus/energie"), 0);
  assert.equal(matchPath(paths, "/hausboot"), -1);
});

test("bar: pages, options, switches and the scene used last", () => {
  const pages = computeBar(
    {
      items: [
        { name: "A", tap_action: nav("/a") },
        { name: "B", tap_action: nav("/b") },
      ],
    },
    hass,
    "/b",
  );
  assert.deepEqual(
    pages.map((i) => i.active),
    [false, true],
  );
  const opts = computeBar(
    { items: ["Tag", "Kochen"].map((state) => ({ entity: "input_select.modus", state })) },
    hass,
    "/",
  );
  assert.deepEqual(
    opts.map((i) => [i.name, i.active]),
    [
      ["Tag", false],
      ["Kochen", true],
    ],
  );
  assert.deepEqual(opts[0].tap, {
    action: "perform-action",
    perform_action: "input_select.select_option",
    target: { entity_id: "input_select.modus" },
    data: { option: "Tag" },
  });
  const scenes = computeBar(
    { items: ["scene.nacht", "scene.film", "scene.neu"].map((entity) => ({ entity })) },
    hass,
    "/",
  );
  assert.deepEqual(
    scenes.map((i) => i.active),
    [false, true, false],
  );
  assert.deepEqual(
    scenes.map((i) => i.na),
    [false, false, false],
  );
  const sw = computeBar({ items: [{ entity: "light.wohnzimmer" }, { entity: "switch.weg" }] }, hass, "/");
  assert.deepEqual(
    sw.map((i) => [i.active, i.na, i.act]),
    [
      [true, false, true],
      [false, true, false],
    ],
  );
});

test("button editor: round trip, defaults dropped, unknown keys kept", () => {
  for (const config of [
    { entity: "light.wohnzimmer", grid_options: { columns: 3, rows: 2 } },
    { entity: "switch.kette", active: "icon", color: "teal" },
    { entity: "cover.garage", hold: true },
    { entity: "light.wohnzimmer", tap_action: { action: "more-info" } },
    { name: "Kameras", icon: "mdi:cctv", tap_action: nav("/cams") },
    { look: "link", entity: "sensor.vorlauf", subline: { attribute: "x", prefix: "a " }, tap_action: nav("/x") },
    { entity: "sensor.vorlauf", show_state: false, tap_action: nav("/x") },
    { look: "switch", name: "Alles aus", tap_action: nav("/x") },
  ]) {
    const back = buttonFromForm(buttonToForm(config), config);
    if (config.look === "link") delete config.look; // the action already says so
    assert.deepEqual(back, config);
  }
  const names = (data) => JSON.stringify(buttonSchema("de", data));
  assert.match(names({ look: "switch" }), /"active"/);
  assert.doesNotMatch(names({ look: "switch" }), /subline_type/);
  assert.match(names({ look: "link" }), /subline_type/);
});

test("switching the editor to link before an action is chosen keeps the look", () => {
  const c = buttonFromForm({ ...buttonToForm({ entity: "sensor.vorlauf" }), look: "link" }, {});
  assert.equal(c.look, "link");
});

test("bar editor: round trip with options and actions", () => {
  const config = {
    color: "purple",
    items: [
      { name: "Start", icon: "mdi:home", tap_action: nav("/haus") },
      { entity: "input_select.modus", state: "Tag", extra: 1 },
      { entity: "light.wohnzimmer", tap_action: { action: "more-info" } },
    ],
    grid_options: { columns: 12 },
  };
  assert.deepEqual(barFromForm(barToForm(config), config), config);
  assert.ok(barSchema("en").some((f) => f.name === "items"));
});

// ---- checks
const NOW = Date.parse(at) + 12 * 60_000;
const home = {
  ...hass,
  states: Object.fromEntries(
    [
      s("sensor.gateway", "down", { friendly_name: "Gateway" }),
      s("sensor.ping", 140, { friendly_name: "Ping", unit_of_measurement: "ms" }),
      s("sensor.modus", "Abwesend", { friendly_name: "Modus" }),
      s("sensor.weg", "unavailable", { friendly_name: "Zähler" }),
      s("sensor.null", "0.0"),
      s("input_number.grenze", 200),
    ].map((x) => [x.entity_id, x]),
  ),
};
const link = (checks, extra = {}) =>
  computeButton({ name: "Netz", tap_action: nav("/netz"), checks, ...extra }, home, NOW);
const GATEWAY = { entity: "sensor.gateway", ok: "up", text: "Gateway offline" };
const PING = { entity: "sensor.ping", warn: { above: 100 }, text: "Internet langsam" };

test("checks: the worst one wins, whatever its place; the others are counted", () => {
  const b = link([PING, GATEWAY]);
  assert.deepEqual(
    [b.level, b.status.text, b.status.detail, b.status.more],
    ["bad", "Gateway offline", "seit 12 min", 1],
  );
  assert.match(b.color, /error-color/);
  assert.match(buttonClass(b), /\bbad\b.*\bband\b/);
});

test("checks: a measured value shows its reading, not since when", () => {
  assert.deepEqual([link([PING]).level, link([PING]).status.detail], ["warn", "140 ms"]);
  assert.equal(link([{ ...PING, warn: { above: "input_number.grenze" } }]).level, undefined);
  assert.ok(
    buttonEntities({ checks: [{ ...PING, warn: { above: "input_number.grenze" } }] }).includes("input_number.grenze"),
  );
});

test("checks: no usable state is never fine, unless the config names it", () => {
  const gone = link([{ entity: "sensor.weg", ok: "on", text: "Kein Strom" }]);
  assert.deepEqual([gone.level, gone.status.text], ["warn", "Zähler nicht verfügbar"]);
  assert.equal(link([{ entity: "sensor.fehlt" }]).level, "warn");
  assert.equal(link([{ entity: "sensor.weg", ok: ["on", "unavailable"] }]).level, undefined);
  assert.equal(link([{ entity: "sensor.weg", bad: { state: "unavailable" }, text: "Weg" }]).level, "bad");
});

test("checks: level of a failed ok, numbers compared as numbers, a hint keeps the button's color", () => {
  assert.equal(link([{ ...GATEWAY, level: "hint" }]).level, "hint");
  assert.equal(link([{ entity: "sensor.null", ok: 0 }]).level, undefined);
  const hint = link([{ entity: "sensor.modus", hint: { state: "Abwesend" } }], { color: "orange", pulse: true });
  assert.deepEqual([hint.level, hint.color, hint.pulse], ["hint", "var(--orange-color)", false]);
});

test("checks: all fine shows OK or the sub line; without checks and on a switch nothing", () => {
  const fine = { entity: "sensor.gateway", ok: "down" };
  assert.equal(link([fine]).sub, "OK");
  assert.equal(link([fine], { subline: "alles gut" }).sub, "alles gut");
  assert.equal(link([]).status, undefined);
  assert.equal(link([GATEWAY], { look: "switch" }).level, undefined);
});

test("motif and 1 row: the reason in place of the value; the band keeps the value; pulse only when asked", () => {
  const motif = link([GATEWAY, PING], { alert: "motif", pulse: true });
  assert.deepEqual(
    [motif.value, motif.icon, motif.sub, motif.pulse],
    ["Gateway offline", "mdi:alert-octagon", "seit 12 min · +1", true],
  );
  assert.equal(buttonBand(motif), "");
  const row = link([GATEWAY], { grid_options: { rows: 1 } });
  assert.deepEqual([row.value, buttonBand(row), row.pulse], ["Gateway offline", "", false]);
  const band = link([{ ...GATEWAY, text: "<b>" }]);
  assert.equal(band.value, "");
  assert.match(buttonBand(band), /&lt;b&gt;/);
  assert.equal(buttonLabel(link([GATEWAY])), "Netz: Gateway offline, seit 12 min");
  assert.equal(buttonLabel(row), "Netz: Gateway offline, seit 12 min");
});

test("fmtSince: minutes, hours, days", () => {
  assert.deepEqual(
    [20_000, 5 * 60_000, 3 * 3_600_000, 86_400_000, 3 * 86_400_000].map((ms) => fmtSince(ms, "de")),
    ["seit eben", "seit 5 min", "seit 3 h", "seit 1 Tag", "seit 3 Tagen"],
  );
});

test("editor: checks round trip, defaults dropped, unknown keys kept; only offered for a link", () => {
  const config = {
    entity: "sensor.gateway",
    tap_action: nav("/netz"),
    checks: [
      { entity: "sensor.gateway", text: "Gateway offline", ok: ["up", "online"], level: "warn", note: "x" },
      { entity: "sensor.ping", hint: { above: 50 }, warn: { above: 100 }, bad: { state: "off" } },
    ],
    alert: "motif",
    pulse: true,
  };
  assert.deepEqual(buttonFromForm(buttonToForm(config), config), config);
  const plain = { entity: "sensor.gateway", tap_action: nav("/netz") };
  assert.deepEqual(buttonFromForm(buttonToForm(plain), plain), plain);
  const names = (look) => JSON.stringify(buttonSchema("de", { look }));
  assert.match(names("link"), /"checks"/);
  assert.doesNotMatch(names("switch"), /"checks"/);
});
