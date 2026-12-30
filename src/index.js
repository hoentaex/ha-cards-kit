// Cards Kit: small single-purpose cards in one HACS file. Each card registers its own element; this file lists
// them in the card and badge pickers and prints the version once.
import "./kpi-tile/kpi-tile-card.js";
import "./gauge-tile/gauge-tile-card.js";
import "./chips/chips-card.js";
import "./chips/chip-badge.js";
import "./button/button-card.js";
import "./button/button-bar-card.js";

const VERSION = __VERSION__;
const DOCS = "https://github.com/hoentaex/ha-cards-kit";

// Every picker name starts with "Cards Kit": the pickers sort by name, so the kit stays together and one search finds it.
window.customCards = window.customCards || [];
for (const [type, name, description] of [
  [
    "cards-kit-kpi-tile",
    "Cards Kit KPI Tile",
    "One value as a tile: icon, name, the value large, a sub line and a bar.",
  ],
  ["cards-kit-gauge-tile", "Cards Kit Gauge Tile", "One value as an open arc with the icon inside: normal or compact."],
  [
    "cards-kit-chips",
    "Cards Kit Chips",
    "A row of small chips: left, center, right or spread; in a section or as the view's header.",
  ],
  [
    "cards-kit-button",
    "Cards Kit Button",
    "Switches something or leads to a page; optionally only when held for a second.",
  ],
  [
    "cards-kit-button-bar",
    "Cards Kit Button Bar",
    "Several pages, scenes or options in one card, the active one marked.",
  ],
]) {
  if (!window.customCards.some((c) => c.type === type))
    window.customCards.push({ type, name, description, preview: true, documentationURL: DOCS });
}

window.customBadges = window.customBadges || [];
if (!window.customBadges.some((b) => b.type === "cards-kit-chip-badge"))
  window.customBadges.push({
    type: "cards-kit-chip-badge",
    name: "Cards Kit Chip",
    description: "One chip in the badge row, in the look of the kit's tiles.",
    preview: true,
    documentationURL: DOCS,
  });

console.info(`%c CARDS-KIT %c v${VERSION} `, "color:#fff;background:#2f6fb3;font-weight:700", "color:#2f6fb3");
