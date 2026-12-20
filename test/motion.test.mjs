import assert from "node:assert/strict";
import { test } from "node:test";

globalThis.HTMLElement ??= class {};
const { animationConfig, effectOf } = await import("../src/motion/config.js");
const { computeTile } = await import("../src/kpi-tile/tile.js");
const { computeGauge } = await import("../src/gauge-tile/gauge.js");
const kpi = await import("../src/kpi-tile/editor.js");
const gauge = await import("../src/gauge-tile/editor.js");

const hassOf = (state, attributes = {}) => ({
  locale: { language: "de" },
  states: { "sensor.x": { entity_id: "sensor.x", state: String(state), attributes }, "sensor.max": { state: "200" } },
});
const of = (state, dc, unit, config = {}, attributes = {}) => {
  const hass = hassOf(state, { device_class: dc, unit_of_measurement: unit, ...attributes });
  const c = { entity: "sensor.x", animation: true, ...config };
  return effectOf(c, hass, computeTile(c, hass));
};

test("nothing moves without the key; true takes the defaults; unknown values fall back", () => {
  assert.equal(animationConfig({}), null);
  assert.equal(animationConfig({ animation: false }), null);
  const defaults = { effect: "auto", intensity: "subtle", when: "always", values: true };
  assert.deepEqual(animationConfig({ animation: true }), defaults);
  assert.deepEqual(animationConfig({ animation: { effect: "disco", intensity: "max", when: "x" } }), defaults);
  assert.equal(of(5, "power", "kW", { animation: undefined }), null);
  assert.equal(of(5, "power", "kW", { animation: { effect: "none" } }), null);
});

test("auto picks the effect by device class, unit and icon", () => {
  const e = (...a) => of(...a).effect;
  assert.equal(e(5, "power", "kW"), "flow");
  assert.equal(e(5, "power", "kW", {}, { icon: "mdi:solar-power" }), "sun");
  assert.equal(e(5, "power", "kW", { icon: "mdi:solar-panel" }), "sun");
  assert.equal(e(5, "energy", "kWh", {}, { icon: "mdi:solar-power" }), "cells");
  assert.equal(e(5, undefined, "kWh"), "cells");
  assert.equal(e(50, "battery", "%"), "level");
  assert.equal(e(900, "volume_storage", "L", { bar: { max: 3000 } }), "level");
  assert.equal(e(900, "volume_storage", "L"), "glow", "no level without a known maximum");
  assert.equal(e(20, "temperature", "°C"), "warmth");
  assert.equal(e(-2, "temperature", "°C"), "snow");
  assert.equal(e(30, "temperature", "°F"), "snow");
  assert.equal(e(50, "temperature", "°F"), "warmth");
  assert.equal(e(50, "humidity", "%"), "drops");
  assert.equal(e(2, "precipitation_intensity", "mm/h"), "rain");
  assert.equal(e(20, "wind_speed", "km/h"), "wind");
  assert.equal(e(900, "carbon_dioxide", "ppm"), "bubbles");
  assert.equal(e(9, "pm25", "µg/m³"), "dust");
  assert.equal(e(230, "voltage", "V"), "glow");
});

test("a chosen effect wins; level without a fill becomes a glow", () => {
  assert.equal(of(5, "power", "kW", { animation: { effect: "rain" } }).effect, "rain");
  assert.equal(of(5, "power", "kW", { animation: { effect: "level" } }).effect, "glow");
});

test("liveliness follows the configured range, else the usual range, else the middle; 0 stands still", () => {
  assert.equal(of(5, "power", "kW", { bar: { max: 10 } }).f, 0.5);
  assert.equal(of(50, "power", "W", { bar: { max: "sensor.max" } }).f, 0.25);
  assert.equal(of(0, "power", "kW").f, 0);
  assert.equal(of(3, "power", "kW").f, 0.5);
  assert.equal(of(80, "humidity", "%").f, 1);
  assert.equal(of(400, "carbon_dioxide", "ppm").f, 0);
  assert.equal(of(10, "wind_speed", "m/s").f, 0.45);
  assert.equal(of(-12, "temperature", "°C").f, 1);
  assert.equal(of(0, "precipitation", "mm").f, 0);
  assert.equal(of(25, "battery", "%").p, 25);
});

test("negative power flows backwards and counts by its amount", () => {
  const back = of(-4, "power", "kW", { bar: { max: 8 } });
  assert.equal(back.dir, -1);
  assert.equal(back.f, 0.5);
  assert.equal(of(-4, "power", "kW").f, 0.5);
});

test("when: alert shows the effect on warning or critical only; missing values and text never move", () => {
  const animation = { when: "alert" };
  assert.equal(of(20, "temperature", "°C", { animation, warn: { above: 30 } }), null);
  assert.equal(of(31, "temperature", "°C", { animation, warn: { above: 30 } }).effect, "warmth");
  assert.equal(of("unavailable", "power", "kW"), null);
  assert.equal(of("fallend"), null);
});

test("a trend keeps the fill of a configured range for the effect; the gauge has a fill only with a range", () => {
  assert.equal(of(50, "battery", "%", { trend: true }).p, 50);
  const g = (state, attributes, config = {}) => {
    const hass = hassOf(state, attributes);
    const c = { entity: "sensor.x", animation: true, ...config };
    return effectOf(c, hass, computeGauge(c, hass));
  };
  assert.equal(g(40, { unit_of_measurement: "%", device_class: "battery" }).p, 40);
  assert.equal(g(100, { unit_of_measurement: "W" }, { max: 400 }).f, 0.25);
  assert.equal(g(100, { unit_of_measurement: "W" }).p, undefined);
});

test("the model carries what a gliding number needs", () => {
  const t = (state, config = {}) => computeTile({ entity: "sensor.x", ...config }, hassOf(state));
  assert.equal(t(3.456).digits, 2);
  assert.equal(t(3).digits, 0);
  assert.equal(t(3.4, { digits: 3 }).digits, 3);
  assert.equal(t(3.4).num, 3.4);
  assert.equal(t("text").num, null);
});

test("editor: config → form → config keeps the animation, defaults are dropped", () => {
  for (const ed of [kpi, gauge]) {
    for (const animation of [
      { effect: "auto" },
      { effect: "none" },
      { effect: "sun", intensity: "strong", when: "alert", values: false },
    ])
      assert.deepEqual(ed.fromFormData(ed.toFormData({ entity: "sensor.a", animation })), {
        entity: "sensor.a",
        animation,
      });
    assert.deepEqual(ed.fromFormData(ed.toFormData({ entity: "sensor.a", animation: true })), {
      entity: "sensor.a",
      animation: { effect: "auto" },
    });
    const off = { ...ed.toFormData({ entity: "sensor.a", animation: true }), anim_on: false };
    assert.deepEqual(ed.fromFormData(off), { entity: "sensor.a" });
  }
});

test("editor: the animation's fields appear once it is on, all labelled in both languages", () => {
  const names = (schema) => schema.flatMap((s) => (s.schema ? names(s.schema) : [s.name])).filter(Boolean);
  for (const ed of [kpi, gauge]) {
    const off = names(ed.editorSchema("de", ed.toFormData({ entity: "sensor.a" })));
    assert.ok(off.includes("anim_on") && !off.includes("anim_effect"));
    const on = names(ed.editorSchema("de", ed.toFormData({ entity: "sensor.a", animation: true })));
    for (const n of ["anim_effect", "anim_intensity", "anim_when", "anim_values"]) {
      assert.ok(on.includes(n), n);
      for (const lang of ["de", "en"]) assert.notEqual(ed.labelFor(lang, n), n);
    }
  }
});
