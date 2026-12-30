# Changelog

## 0.7.1 (2026-12-30)

- **Easier to find:** in the card and badge pickers every name now starts with "Cards Kit" (e.g. "Cards Kit Button"), so the
  kit's cards stand together and one search shows them all. The types in the YAML stay the same.

## 0.7.0 (2026-12-30)

- **Buttons with checks:** a link button can show whether all is well behind it. `checks` is a list of entities with what
  is fine (`ok`) or with thresholds (`hint`, `warn`, `bad`); the worst one is shown, an unavailable entity always warns.
- **Two ways to show a problem (`alert`):**
  - `band` (default): the value stays, a band at the bottom names the reason and since when. It is always the same height,
    so buttons next to each other line up.
  - `motif`: a warning sign takes the place of the motif, the reason that of the value.
- Warnings and critical states tint border, surface and value as on the KPI and gauge tiles; a hint stays neutral.
- **`pulse: true`:** a soft ring around the button while critical; off by default.
- Editor group "Checks", demo section, screenshots and 8 new tests.

## 0.6.0 (2026-12-30)

- **`custom:cards-kit-button`**: one button as one card, for what Home Assistant's own tile card does not cover:
  - **Look `switch`:** the whole tile is the switch; on = full color (`active: icon`: only the icon). Shows a light's
    brightness or a fan's speed.
  - **Look `link`:** leads to a page and shows a live value of it, with a large motif from 2 rows and an arrow at
    1 row. Taken by itself when the tap action is `navigate` or `url`.
  - **`hold: true`:** only runs after being held for a second, the color runs through meanwhile.
  - Same structure and font sizes as the KPI tile. Locks, covers and valves only toggle by default together with
    `hold`, else a tap opens the details.
- **`custom:cards-kit-button-bar`**: several pages, options of a select helper, scenes or switches in one card; a marker
  glides to the active one.
- Editors for both, demo section, screenshots and 11 new tests. The kit can now switch things; before it only read.

## 0.5.1 (2026-12-21)

- **Unique names:** every card now carries the prefix `cards-kit-`, so it cannot clash with cards of other projects:

  | Card | New | Before |
  |---|---|---|
  | KPI tile | `custom:cards-kit-kpi-tile` | `custom:kpi-tile-card` |
  | Gauge tile | `custom:cards-kit-gauge-tile` | `custom:gauge-tile-card` |
  | Chips | `custom:cards-kit-chips` | `custom:chips-card` |
  | Chip badge | `custom:cards-kit-chip-badge` | `custom:chip-badge` |

- The old tile names keep working while no other card takes them; the card picker offers the new names. The chips
  were renamed without the old names, as they came out only in 0.5.0 the same day: change `chips-card` to
  `cards-kit-chips` and `chip-badge` to `cards-kit-chip-badge` in the YAML.

## 0.5.0 (2026-12-21)

- **Chips**, small pills in the look of the tiles (round tinted icon dot, value, optionally the name as a second line):
  - **`custom:chips-card`**: a row of chips, in a section or as the view's header card. `alignment` `start`,
    `center`, `end` or `justify`; `overflow` `wrap` or `scroll`; `type: spacer` pushes the following chips to the
    right. When a shown chip has two lines, every chip of the row takes that height.
  - **`custom:chip-badge`**: one chip in Home Assistant's badge row, always 36 px like its badges.
  - `warn` / `bad` as on the KPI tile, plus `{ state: … }`. `show: active` or `alert` hides a chip until its entity is
    active or warns; it folds away and the others move up. A card whose chips are all hidden hides itself. Nothing
    hides while the dashboard is edited.
  - Off states grey the icon dot; a weather entity shows its temperature; a chip without an entity is an action.
  - `pulse: true`: a soft ring around chips with a warning (every 4 s, critical every 3 s), still with "reduce motion".
  - Editors: the card's chips as a sortable list edited in a dialog (Home Assistant 2025.7 or newer), the badge as one
    form. 11 new tests, demo section and screenshots.

## 0.4.0 (2026-12-20)

- **Soft motion** (`animation`) for the KPI and the gauge tile, off by default and set per card:
  - **Values glide:** number, bar and arc run to a new value instead of jumping.
  - **An effect behind the content**, in the tile's color and livelier with the value: flow (power, data rate), cells
    (energy), sun (solar power, brightness), level (battery, tank), warmth, snow (below 3 °C), drops (humidity), rain,
    wind, bubbles (CO₂, gas), dust and glow. `effect: auto` picks the one that fits the entity.
  - `intensity` (`subtle`, `normal`, `strong`), `when: alert` (only on warning or critical), `values: false`. New
    group "Animation" in both editors.
  - Stands still with the device's "reduce motion" setting, off screen and for missing values.
- Tiles update in place instead of being rebuilt with every new value.

## 0.3.0 (2026-11-22)

- **KPI tile: trend line** (`trend`), like the trend graph of Home Assistant's tile card but with its own color:
  the history of the last hours (`hours_to_show`, default 24) as a line with a fading fill, flush across the bottom
  of the tile. `detail: false` draws one point per hour. Data from Home Assistant's history stream, live.
- A bar **or** a trend at the bottom, never both: with both configured the trend wins. The editor's group "Bar" is
  now "Bottom" with *nothing / bar (percent) / bar (range) / trend*.
- The line takes the warning or critical color with the tile; without `color` it uses the tile's color. No trend at
  1 row, for text states or without the history integration.

## 0.2.0 (2026-11-21)

- **Gauge tile** (`custom:gauge-tile-card`): one value as an open 270° arc with the icon inside, one card per value
  like the KPI tile. Two layouts: **normal** (arc centered, value and name below, 4 × 2; from 3 rows a bigger arc and
  the sub line) and **compact** (small arc left, name and value beside it, 4 × 1).
- Range from `min` / `max` (`max` also an entity), % values 0–100 without them; an optional **marker** as a line on
  the arc (number or entity).
- Icon with a tinted background by default (`icon_background: false` turns it off). Colors, warning/critical
  thresholds, tap action and greyed-out missing values as in the KPI tile. Visual editor in German and English.

## 0.1.0 (2026-11-21)

First release of the kit: one HACS file, `ha-cards-kit.js`, for small single-purpose cards.

- **KPI Tile** (`custom:kpi-tile-card`): one value as one card, in the look of the KPI tiles of the sibling cards
  (oil, heating, energy, Tibber): a round icon, the name, the value large with a small unit, a sub line and a thin bar.
- Made for the **sections view**: the heading comes from Home Assistant's heading card, size and position from the
  grid (default 4 columns × 2 rows), hiding from the visibility conditions. The look follows the height: 1 row
  compact (icon left, value only), 2 rows standard, 3 rows large (icon on top).
- **Sub line** from a fixed text, an attribute, another entity or the time since the last change, with prefix and
  suffix. **Bar** as a percentage or a range; min, max and a marker (reserve, target) as numbers or entities.
- **Thresholds** for warning and critical, above or below a value (or an entity): the tile turns the theme's warning
  or error color with a tinted border.
- Name, icon, unit, decimals and color default to the entity (friendly name, icon, unit, display precision, device
  class); colors are Home Assistant's color names.
- A missing, unavailable or unknown entity keeps its tile, greyed out with the reason, so the grid never shows a gap.
- Tap: Home Assistant's actions (more-info by default). Visual editor in German and English.
