import assert from "node:assert/strict";
import { test } from "node:test";

globalThis.HTMLElement ??= class {};
const { chipClass, chipLabel, chipText, computeChip, isActive, justifyOf, rowTall, tapOf } = await import(
  "../src/chips/chip.js"
);
const { badgeFromForm, badgeToForm, cardFromForm, cardSchema, cardToForm, chipFromForm, chipToForm } = await import(
  "../src/chips/editor.js"
);

const at = "2026-12-21T08:00:00Z";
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
      s("sensor.preis", "0.342", {
        friendly_name: "Strompreis",
        unit_of_measurement: "€/kWh",
        device_class: "monetary",
      }),
      s("sensor.grenze", "0.3"),
      s("binary_sensor.fenster", "on", { friendly_name: "Fenster", device_class: "window" }),
      s("binary_sensor.tuer", "off", { friendly_name: "Tür", device_class: "door" }),
      s("light.flur", "off", { friendly_name: "Flur" }),
      s("lock.haustuer", "locked", { friendly_name: "Haustür" }),
      s("person.anna", "not_home", { friendly_name: "Anna" }),
      s("weather.home", "partlycloudy", { friendly_name: "Wetter", temperature: 7.4, temperature_unit: "°C" }),
      s("sensor.steckdose", "unavailable", { friendly_name: "Steckdose" }),
      s("sensor.text", "Gelb morgen", { friendly_name: "Müll" }),
    ].map((x) => [x.entity_id, x]),
  ),
};

test("a sensor chip: value and unit, color by device class, more-info on tap", () => {
  const ch = computeChip({ entity: "sensor.preis", digits: 2 }, hass);
  assert.equal(ch.value, "0,34");
  assert.equal(ch.unit, "€/kWh");
  assert.equal(ch.main, "value");
  assert.equal(ch.two, false);
  assert.equal(ch.color, "var(--teal-color)");
  assert.deepEqual(tapOf({ entity: "sensor.preis" }), { action: "more-info" });
  assert.equal(chipLabel(ch), "Strompreis: 0,34 €/kWh");
});

test("warn and bad: number, entity and state thresholds", () => {
  assert.equal(computeChip({ entity: "sensor.preis", warn: { above: 0.3 } }, hass).level, "warn");
  assert.equal(computeChip({ entity: "sensor.preis", warn: { above: "sensor.grenze" } }, hass).level, "warn");
  const both = computeChip({ entity: "sensor.preis", warn: { above: 0.3 }, bad: { above: 0.34 } }, hass);
  assert.equal(both.level, "bad");
  assert.equal(both.color, "var(--error-color, #db4437)");
  assert.equal(computeChip({ entity: "binary_sensor.fenster", warn: { state: "on" } }, hass).level, "warn");
  assert.equal(computeChip({ entity: "binary_sensor.fenster", warn: { state: ["open", "on"] } }, hass).level, "warn");
  assert.equal(computeChip({ entity: "binary_sensor.tuer", warn: { state: "on" } }, hass).level, "");
});

test("active and off: toggles grey out when off, text sensors never", () => {
  assert.equal(isActive(hass.states["binary_sensor.fenster"]), true);
  assert.equal(isActive(hass.states["lock.haustuer"]), false);
  assert.equal(isActive(hass.states["person.anna"]), false);
  assert.equal(isActive(hass.states["sensor.text"]), true);
  assert.equal(isActive(s("sensor.n", "0")), false);
  const off = computeChip({ entity: "light.flur" }, hass);
  assert.equal(off.off, true);
  assert.equal(off.color, "var(--disabled-color)");
  assert.equal(computeChip({ entity: "sensor.text" }, hass).off, false);
});

test("show: active and alert hide the chip; always keeps it", () => {
  assert.equal(computeChip({ entity: "binary_sensor.tuer", show: "active" }, hass).hidden, true);
  assert.equal(computeChip({ entity: "binary_sensor.fenster", show: "active" }, hass).hidden, false);
  assert.equal(computeChip({ entity: "sensor.preis", show: "alert" }, hass).hidden, true);
  assert.equal(computeChip({ entity: "sensor.preis", show: "alert", warn: { above: 0.3 } }, hass).hidden, false);
  assert.equal(computeChip({ entity: "sensor.steckdose", show: "active" }, hass).hidden, true);
  assert.equal(computeChip({ entity: "sensor.steckdose" }, hass).hidden, false);
});

test("lines: name above the value, name only, icon only", () => {
  const two = computeChip({ entity: "sensor.preis", show_name: true, name: "Preis" }, hass);
  assert.equal(two.two, true);
  assert.match(chipText(two), /<span class="nm">Preis<\/span><span class="vl">0,34<small>€\/kWh<\/small><\/span>/);
  const name = computeChip({ entity: "light.flur", show_state: false, show_name: true }, hass);
  assert.equal(name.main, "name");
  assert.equal(chipText(name), '<span class="vl">Flur</span>');
  const icon = computeChip({ entity: "lock.haustuer", show_state: false }, hass);
  assert.equal(icon.main, "");
  assert.equal(chipText(icon), "");
  assert.match(chipClass(icon, true), /\bonly\b/);
});

test("chips without an entity are actions; weather shows the temperature; missing and unavailable", () => {
  const menu = computeChip(
    { icon: "mdi:dots-vertical", tap_action: { action: "navigate", navigation_path: "/m" } },
    hass,
  );
  assert.equal(menu.main, "");
  assert.equal(menu.na, false);
  assert.deepEqual(tapOf({ icon: "mdi:x" }), { action: "none" });
  assert.equal(computeChip({ name: "Menü" }, hass).main, "name");
  const w = computeChip({ entity: "weather.home" }, hass);
  assert.equal(`${w.value}${w.unit}`, "7,4°C");
  const na = computeChip({ entity: "sensor.steckdose" }, hass);
  assert.equal(na.na, true);
  assert.equal(na.value, "–");
  assert.equal(chipLabel(na), "Steckdose: nicht verfügbar");
  assert.equal(computeChip({ entity: "sensor.gibtsnicht" }, hass).note, "Entity nicht gefunden");
  assert.equal(computeChip({ type: "spacer" }, hass).spacer, true);
});

test("a row is tall when a shown chip has two lines; hidden chips and spacers do not count", () => {
  assert.equal(rowTall([{ two: false }, { spacer: true }]), false);
  assert.equal(rowTall([{ two: false }, { two: true }]), true);
  assert.equal(rowTall([{ two: false }, { two: true, hidden: true }]), false);
  assert.equal(justifyOf("justify"), "space-between");
  assert.equal(justifyOf("end"), "flex-end");
  assert.equal(justifyOf("bogus"), "flex-start");
});

const CARD = {
  alignment: "justify",
  overflow: "scroll",
  pulse: true,
  chips: [
    { entity: "weather.home" },
    {
      entity: "sensor.preis",
      show_name: true,
      name: "Strompreis",
      digits: 2,
      warn: { above: 0.3 },
      bad: { above: "sensor.grenze" },
    },
    { entity: "binary_sensor.fenster", show: "active", warn: { state: ["on", "open"] } },
    { type: "spacer" },
    { icon: "mdi:dots-vertical", show_state: false, tap_action: { action: "navigate", navigation_path: "/menu" } },
  ],
};

test("card config → form → config keeps everything; defaults dropped", () => {
  assert.deepEqual(cardFromForm(cardToForm(CARD)), CARD);
  assert.deepEqual(cardFromForm(cardToForm({ chips: [{ entity: "sensor.preis" }] })), {
    chips: [{ entity: "sensor.preis" }],
  });
  const d = cardToForm({ chips: [] });
  assert.deepEqual(
    cardFromForm({
      ...d,
      chips: [{ type: "chip", entity: "sensor.a", show: "always", name: "", tap_action: { action: "more-info" } }],
    }),
    {
      chips: [{ entity: "sensor.a" }],
    },
  );
  assert.deepEqual(chipFromForm({ warn_dir: "below", warn_value: "1,5" }), { warn: { below: 1.5 } });
  assert.deepEqual(chipToForm({ warn: { state: "on" } }).warn_value, "on");
});

test("keys the editor does not manage are kept, also on the chips", () => {
  const base = {
    ...CARD,
    grid_options: { columns: 12 },
    chips: [{ entity: "sensor.a", hold_action: { action: "toggle" } }],
  };
  const out = cardFromForm({ ...cardToForm(base), pulse: false }, base);
  assert.deepEqual(out.grid_options, { columns: 12 });
  assert.deepEqual(out.chips[0].hold_action, { action: "toggle" });
  assert.equal(out.pulse, undefined);
});

test("badge config → form → config", () => {
  const badge = { entity: "sensor.preis", show_name: true, pulse: true, warn: { above: 0.3 }, show: "alert" };
  assert.deepEqual(badgeFromForm(badgeToForm(badge)), badge);
  assert.equal(badgeToForm(badge).type, undefined);
});

test("the card's chip list is Home Assistant's object selector with labels in the language", () => {
  const list = cardSchema("de").find((f) => f.name === "chips");
  assert.equal(list.selector.object.multiple, true);
  assert.equal(list.selector.object.fields.show_name.label, "Name als zweite Zeile");
  assert.deepEqual(
    list.selector.object.fields.show.selector.select.options.map((o) => o.value),
    ["always", "active", "alert"],
  );
});
