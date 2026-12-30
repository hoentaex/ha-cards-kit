// Every element of the kit carries the prefix cards-kit-, so it cannot clash with cards of other projects. The only
// other names are the two tile names up to v0.5.0, kept as a fallback.
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const src = fileURLToPath(new URL("../src/", import.meta.url));
const files = readdirSync(src, { recursive: true }).filter((f) => f.endsWith(".js"));
const defined = files.flatMap((f) =>
  [...readFileSync(join(src, f), "utf8").matchAll(/customElements\.define\(\s*"([^"]+)"/g)].map((m) => m[1]),
);

test("every element carries the prefix cards-kit-", () => {
  const other = defined.filter((n) => !n.startsWith("cards-kit-")).sort();
  assert.deepEqual(other, ["gauge-tile-card", "kpi-tile-card"]);
  for (const n of ["kpi-tile", "gauge-tile", "chips", "chip-badge", "button", "button-bar"]) {
    assert.ok(defined.includes(`cards-kit-${n}`), n);
    assert.ok(defined.includes(`cards-kit-${n}-editor`), `${n} editor`);
  }
});

test("the pickers offer only the new names", () => {
  const index = readFileSync(join(src, "index.js"), "utf8");
  const types = [...index.matchAll(/\[\s*"([a-z-]+)",\s*"/g)].map((m) => m[1]);
  assert.deepEqual(types, [
    "cards-kit-kpi-tile",
    "cards-kit-gauge-tile",
    "cards-kit-chips",
    "cards-kit-button",
    "cards-kit-button-bar",
  ]);
  assert.match(index, /type: "cards-kit-chip-badge"/);
});

test("every picker name starts with Cards Kit", async () => {
  globalThis.window = {};
  globalThis.HTMLElement ??= class {};
  globalThis.customElements ??= { get: () => undefined, define: () => {} };
  globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} });
  globalThis.document ??= { addEventListener() {}, createElement: () => ({}) };
  globalThis.__VERSION__ = "test";
  await import("../src/index.js");
  const names = [...window.customCards, ...window.customBadges].map((c) => c.name);
  assert.equal(names.length, 6);
  for (const n of names) assert.match(n, /^Cards Kit \S/);
  assert.equal(new Set(names).size, names.length);
});
