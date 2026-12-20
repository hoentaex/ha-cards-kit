# Cards Kit

[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=hoentaex&repository=ha-cards-kit&category=plugin)
[![Release](https://img.shields.io/github/v/release/hoentaex/ha-cards-kit)](https://github.com/hoentaex/ha-cards-kit/releases/latest)
[![Validate](https://github.com/hoentaex/ha-cards-kit/actions/workflows/validate.yml/badge.svg)](https://github.com/hoentaex/ha-cards-kit/actions/workflows/validate.yml)
[![HACS Validation](https://github.com/hoentaex/ha-cards-kit/actions/workflows/hacs.yml/badge.svg)](https://github.com/hoentaex/ha-cards-kit/actions/workflows/hacs.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**[Deutsch](#deutsch) · [English](#english)**

<img src="screenshots/motion.webp" alt="Kacheln mit sanfter Animation, hell und dunkel: Werte, Balken und Bögen gleiten, dahinter bewegen sich Sonne, Füllstand, Regen und mehr / Tiles with soft motion, light and dark" width="860">

---

## Deutsch

Kleine Karten mit genau einer Aufgabe, alle in **einer** Datei:

- **[KPI-Kachel](#kpi-kachel-customkpi-tile-card):** ein Wert groß, dazu Unterzeile und Balken oder Trendlinie.
- **[Bogen-Kachel](#bogen-kachel-customgauge-tile-card):** ein Wert als offener Bogen, normal oder kompakt.
- **[Animation](#animation-beide-kacheln):** auf Wunsch sanfte Bewegung für beide, Standard ist aus.

Alles lässt sich im grafischen Editor einstellen, auf Deutsch und Englisch. Look und Farben passen zu den
Schwesterkarten
[Oil Overview](https://github.com/hoentaex/ha-oil-overview-card),
[Energy Overview](https://github.com/hoentaex/ha-energy-overview-card),
[Central Heating](https://github.com/hoentaex/ha-central-heating-card) und
[Tibber Battery](https://github.com/hoentaex/ha-tibber-battery-card).

> [!WARNING]
> **Privates Hobbyprojekt.** Die Karten sind für meine eigene Installation entstanden und werden in der Freizeit
> gepflegt. Es gibt keine Gewährleistung und keinen Support: **Die Nutzung erfolgt auf eigene Gefahr.**
> Die Karten lesen nur Zustände aus Home Assistant – sie schalten nichts.

### Installation

**Über den Marketplace:**

[![Repository im Marketplace öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=hoentaex&repository=ha-cards-kit&category=plugin)

oder von Hand: **Marketplace → ⋮ → Benutzerdefinierte Repositories** → `https://github.com/hoentaex/ha-cards-kit`,
Typ **Dashboard** → *Cards Kit* installieren → Browser neu laden.

**Manuell:** `ha-cards-kit.js` aus dem [letzten Release](https://github.com/hoentaex/ha-cards-kit/releases/latest)
nach `/config/www/` kopieren, unter **Einstellungen → Dashboards → ⋮ → Ressourcen** `/local/ha-cards-kit.js` als
**JavaScript-Modul** eintragen, Browser neu laden.

Benötigt Home Assistant 2024.11 oder neuer. Was sich je Version geändert hat, steht im [Changelog](CHANGELOG.md).

### KPI-Kachel (`custom:kpi-tile-card`)

Ein Wert als eine Karte: Icon, Name, der Wert groß, eine Unterzeile und unten ein Balken oder eine Trendlinie.
Gedacht für die **Abschnitte-Ansicht** (Sections).

| Hell | Dunkel |
|---|---|
| <img src="screenshots/sections-light.png" alt="KPI-Kacheln in drei Abschnitten, helles Theme" width="420"> | <img src="screenshots/sections-dark.png" alt="KPI-Kacheln in drei Abschnitten, dunkles Theme" width="420"> |

- **Überschrift:** die Überschrift-Karte (Heading) von Home Assistant, mit Icon und Badges.
- **Größe und Position:** im Layout-Tab der Karte, Standard 4 von 12 Spalten × 2 Reihen.
- **Darstellung folgt der Höhe:** 1 Reihe kompakt (Icon links, daneben Name und Wert), 2 Reihen Standard (Unterzeile
  und Balken oder Trend), 3 Reihen groß (Icon oben).
- **Trend:** der Verlauf der letzten Stunden als Linie mit Fläche, unten randlos über die ganze Breite – wie das
  Trenddiagramm der Kachel-Karte von Home Assistant, aber mit eigener Farbe. Balken **oder** Trend: Stehen beide in
  der Konfiguration, gilt der Trend. Bei Warnung oder kritisch färbt sich die Linie mit. Braucht die
  Verlaufs-Integration (Standard) und Zahlenwerte.
- **Fehlende Werte:** Die Kachel bleibt stehen, ausgegraut mit „nicht verfügbar“, „unbekannt“ oder „Entity nicht
  gefunden“. So entsteht keine Lücke. Wer sie lieber ausblendet: Sichtbarkeits-Tab, Bedingung „Zustand ist nicht
  unavailable“ (dann rücken die folgenden Karten nach, am Ende einer Reihe kann eine Lücke bleiben).

In der Masonry-Ansicht ist jede Kachel so breit wie die Spalte; nebeneinander geht es dort mit einer Raster-Karte
(`grid`).

Fehlender Wert, hier die CPU:

| Hell | Dunkel |
|---|---|
| <img src="screenshots/server-unavailable-light.png" alt="CPU nicht verfügbar, Kachel ausgegraut" width="420"> | <img src="screenshots/server-unavailable-dark.png" alt="CPU nicht verfügbar, Kachel ausgegraut, dunkel" width="420"> |

#### Optionen

| Option | Standard | Bedeutung |
|---|---|---|
| `entity` | – | Die Entity, deren Zustand gezeigt wird |
| `name` | Anzeigename | Beschriftung über dem Wert |
| `icon` | Icon der Entity | z. B. `mdi:storage-tank` |
| `unit` | Einheit der Entity | Nur die Anzeige. Umrechnen (W → kW) in den Entity-Einstellungen |
| `digits` | Anzeigegenauigkeit der Entity | Nachkommastellen |
| `color` | nach Geräteklasse | Farbname von Home Assistant (`orange`, `teal`, …) oder CSS-Farbe |
| `subline` | – | Text, oder `{ attribute }`, `{ entity }`, `{ last_changed: true }`, jeweils mit `prefix` / `suffix` |
| `bar` | – | `{ percent: true }` oder `{ min, max }`; dazu `marker`. `min`, `max`, `marker` auch als Entity |
| `trend` | – | Trendlinie statt Balken: `{ hours_to_show, color, detail }` oder `true`. Standard 24 h, Kachelfarbe, `detail: true` (aus: ein Punkt je Stunde) |
| `warn`, `bad` | – | `{ above: x }` oder `{ below: x }`, `x` auch als Entity. Färbt die Kachel gelb bzw. rot |
| `animation` | – | Sanfte Bewegung, siehe [Animation](#animation-beide-kacheln) |
| `tap_action` | `more-info` | Aktionen von Home Assistant |

```yaml
type: custom:kpi-tile-card
entity: sensor.heizoel_fuellstand
name: Füllstand
subline:
  attribute: reichweite_tage
  prefix: "reicht noch "
  suffix: " Tage"
bar:
  max: 3000
  marker: sensor.heizoel_reserve
warn: { below: 800 }
bad: { below: 500 }
grid_options:
  columns: 8
  rows: 3
```

#### Trendlinie

| Hell | Dunkel |
|---|---|
| <img src="screenshots/trend-light.png" alt="KPI-Kacheln mit Trendlinie, helles Theme" width="420"> | <img src="screenshots/trend-unavailable-dark.png" alt="KPI-Kacheln mit Trendlinie, Strompreis über der Warnschwelle, dunkles Theme" width="420"> |

```yaml
type: custom:kpi-tile-card
entity: sensor.strompreis
digits: 3
warn: { above: 0.3 }
trend:
  hours_to_show: 24
  color: blue
grid_options:
  columns: 6
  rows: 3
```

### Bogen-Kachel (`custom:gauge-tile-card`)

Ein Wert als offener Bogen (270°, unten offen) mit dem Icon darin. Wie die KPI-Kachel eine Karte je Wert für die
Abschnitte-Ansicht; Farben, Schwellen, Tippen und fehlende Werte verhalten sich gleich.

- **Darstellung** (`layout`): **Normal** – Bogen mittig, Wert und Name darunter (Standard 4 × 2); ab 3 Reihen Höhe
  größerer Bogen und die Unterzeile. **Kompakt** – kleiner Bogen links, Name und Wert daneben (Standard 4 × 1).
- **Bereich:** Werte in % laufen von 0 bis 100. Für andere Einheiten `max` angeben (auch als Entity), dazu `min`.
- **Marker** (optional): ein Strich auf dem Bogen, z. B. Reserve oder Ziel. Ohne `marker` gibt es keinen.

| Hell | Dunkel |
|---|---|
| <img src="screenshots/gauges-light.png" alt="Bogen-Kacheln normal und kompakt, helles Theme" width="420"> | <img src="screenshots/gauges-unavailable-dark.png" alt="Bogen-Kacheln mit Warnungen und fehlendem Wert, dunkles Theme" width="420"> |

Links der Normalfall, rechts mit Warnungen und einem fehlenden Wert.

| Option | Standard | Bedeutung |
|---|---|---|
| `entity` | – | Die Entity, deren Zustand gezeigt wird |
| `layout` | `normal` | `normal` oder `compact` |
| `name`, `icon`, `unit`, `digits`, `color` | aus der Entity | wie bei der KPI-Kachel |
| `icon_background` | `true` | Icon mit getöntem Kreis |
| `min`, `max` | 0, bei % 100 | Bereich des Bogens; `max` auch als Entity |
| `marker` | – | Strich auf dem Bogen (Zahl oder Entity) |
| `subline` | – | wie bei der KPI-Kachel; nur Normal ab 3 Reihen |
| `warn`, `bad` | – | `{ above: x }` oder `{ below: x }`, `x` auch als Entity |
| `animation` | – | Sanfte Bewegung, siehe [Animation](#animation-beide-kacheln) |
| `tap_action` | `more-info` | Aktionen von Home Assistant |

```yaml
type: custom:gauge-tile-card
entity: sensor.speicher_soc
marker: sensor.speicher_reserve
subline:
  attribute: reichweite
  prefix: "reicht "
warn: { below: 30 }
bad: { below: 15 }
grid_options:
  columns: 6
  rows: 3
```

### Animation (beide Kacheln)

Sanfte Bewegung, je Kachel einschaltbar. **Standard ist aus:** Ohne `animation` steht alles still. Das animierte Bild
ganz oben zeigt sie mit wechselnden Werten.

- **Werte gleiten:** Zahl, Balken und Bogen laufen zum neuen Wert, statt zu springen.
- **Effekt im Hintergrund:** in der Kachelfarbe, hinter dem Text, mit dem Wert lebhafter. Bei Warnung oder kritisch
  färbt er sich mit.

| Hell | Dunkel |
|---|---|
| <img src="screenshots/motion-light.png" alt="Kacheln mit Effekten im Hintergrund, helles Theme" width="420"> | <img src="screenshots/motion-dark.png" alt="Kacheln mit Effekten im Hintergrund, dunkles Theme" width="420"> |

**Im Editor** steht alles in der Gruppe „Animation“. Zuerst gibt es dort nur den Schalter „Sanfte Bewegung“, die
übrigen Felder erscheinen, sobald er an ist:

| Ziel | Einstellung |
|---|---|
| Gar keine Bewegung | „Sanfte Bewegung“ aus (Standard) |
| Kein Effekt, aber gleitende Werte | „Effekt im Hintergrund“: *Keiner, nur gleitende Werte* |
| Effekt ohne gleitende Werte | „Werte gleiten lassen“ aus |
| Ein bestimmter Effekt | im selben Feld auswählen statt *Automatisch (passend zur Entity)* |
| Effekt nur im Ernstfall | „Effekt zeigen“: *Nur bei Warnung oder kritisch* |

**In YAML** unter `animation` (`animation: true` nimmt überall den Standard):

| Option | Standard | Bedeutung |
|---|---|---|
| `effect` | `auto` | `auto`, `none` (nur gleitende Werte) oder fest einer aus der nächsten Tabelle |
| `intensity` | `subtle` | `subtle`, `normal`, `strong` |
| `when` | `always` | `always` oder `alert`: Effekt nur bei Warnung oder kritisch |
| `values` | `true` | Zahl, Balken und Bogen gleiten |

| Effekt | Automatisch bei | Verhalten |
|---|---|---|
| `flow` | Leistung, Strom, Datenrate | Licht gleitet an Linien entlang, bei negativen Werten rückwärts |
| `cells` | Energie (kWh) | Zellen füllen sich wie der Balken; ohne `max` nur ein Schimmer |
| `sun` | Leistung mit Solar-Icon, Helligkeit | Sonne mit atmendem Schein, größer mit dem Wert, bei 0 keine |
| `level` | Batterie, Tank | Flüssigkeit auf der echten Füllhöhe; braucht % oder `max` |
| `warmth` / `snow` | Temperatur ab / unter 3 °C | aufsteigende Schlieren / Schnee |
| `drops`, `rain`, `wind` | Luftfeuchte, Niederschlag, Wind | Tropfen, Regen, Windschlieren |
| `bubbles`, `dust` | CO₂ und Gas, Feinstaub | Blasen, Staub |
| `glow` | alles andere | langsames Leuchten |

Mit einem Bereich (`bar: { max }`, beim Bogen `max`) folgt der Effekt dem Wert am genauesten. Ist am Gerät
„Bewegung reduzieren“ eingestellt, bewegt sich nichts. Außerhalb des Bildschirms pausieren die Effekte.

```yaml
type: custom:kpi-tile-card
entity: sensor.pv_leistung
icon: mdi:solar-power
bar: { max: 10 }
animation:
  effect: auto
  intensity: subtle
```

### Wenn etwas fehlt

| Symptom | Ursache |
|---|---|
| Kachel ausgegraut, „Entity nicht gefunden“ | Tippfehler in `entity` |
| Kein Balken | Zustand ist keine Zahl, `max` fehlt, oder es ist auch `trend` gesetzt (der Trend gewinnt) |
| Keine Trendlinie | nur 1 Reihe Höhe, Text-Zustand, oder die Entity hat keinen Verlauf |
| Bogen leer | Einheit ist nicht % und `max` fehlt |
| Keine Unterzeile | KPI-Kachel mit 1 Reihe, Bogen-Kachel kompakt oder unter 3 Reihen |
| Nichts bewegt sich | „Sanfte Bewegung“ aus, oder am Gerät ist „Bewegung reduzieren“ eingestellt; Sonne, Regen und Wind ruhen bei 0 |
| Leuchten statt Füllstand | Einheit ist nicht % und `max` fehlt |

---

## English

Small single-purpose cards, all in **one** file:

- **[KPI tile](#kpi-tile-customkpi-tile-card):** one value large, with a sub line and a bar or a trend line.
- **[Gauge tile](#gauge-tile-customgauge-tile-card):** one value as an open arc, normal or compact.
- **[Animation](#animation-both-tiles):** optional soft motion for both, off by default.

Everything can be set in the visual editor, in English and German. Look and colors match the sibling cards linked
above.

> [!WARNING]
> **Private hobby project**, built for my own installation and maintained in spare time, without warranty or
> support: **use at your own risk.** The cards only read states – they never switch anything.

### Installation

**Via the Marketplace:**

[![Open this repository in the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=hoentaex&repository=ha-cards-kit&category=plugin)

or by hand: **Marketplace → ⋮ → Custom repositories** → `https://github.com/hoentaex/ha-cards-kit`, type
**Dashboard** → install *Cards Kit* → reload the browser.

**Manually:** copy `ha-cards-kit.js` from the [latest release](https://github.com/hoentaex/ha-cards-kit/releases/latest)
to `/config/www/`, add `/local/ha-cards-kit.js` as a **JavaScript module** under **Settings → Dashboards → ⋮ →
Resources**, reload the browser.

Needs Home Assistant 2024.11 or newer. The [changelog](CHANGELOG.md) lists what changed in each version.

### KPI tile (`custom:kpi-tile-card`)

One value as one card: icon, name, the value large, a sub line and at the bottom a bar or a trend line. Made for
the **sections view**.

| Light | Dark |
|---|---|
| <img src="screenshots/sections-light.png" alt="KPI tiles in three sections, light theme" width="420"> | <img src="screenshots/sections-dark.png" alt="KPI tiles in three sections, dark theme" width="420"> |

- **Heading:** Home Assistant's heading card, with icon and badges.
- **Size and position:** in the card's Layout tab, default 4 of 12 columns × 2 rows.
- **The look follows the height:** 1 row compact (icon left, name and value beside it), 2 rows standard (sub line
  and bar or trend), 3 rows large (icon on top).
- **Trend:** the history of the last hours as a line with a fill, flush across the bottom – like the trend graph of
  Home Assistant's tile card, but with its own color. A bar **or** a trend: with both configured the trend wins. On
  warning or critical the line takes that color. Needs the history integration (default) and numeric values.
- **Missing values:** the tile stays in place, greyed out with "unavailable", "unknown" or "Entity not found", so
  there is no gap. To hide it instead, add the visibility condition "state is not unavailable" (the following cards
  move up; a gap can remain at the end of a row).

In the masonry view each tile is as wide as the column; use a `grid` card to put tiles side by side there.

| Option | Default | Meaning |
|---|---|---|
| `entity` | – | The entity whose state is shown |
| `name` | display name | Label above the value |
| `icon` | the entity's icon | e.g. `mdi:storage-tank` |
| `unit` | the entity's unit | Display only. Convert (W → kW) in the entity settings |
| `digits` | the entity's display precision | Decimals |
| `color` | by device class | Home Assistant color name (`orange`, `teal`, …) or CSS color |
| `subline` | – | Text, or `{ attribute }`, `{ entity }`, `{ last_changed: true }`, each with `prefix` / `suffix` |
| `bar` | – | `{ percent: true }` or `{ min, max }`, plus `marker`. `min`, `max`, `marker` can be entities |
| `trend` | – | Trend line instead of the bar: `{ hours_to_show, color, detail }` or `true`. Default 24 h, the tile's color, `detail: true` (off: one point per hour) |
| `warn`, `bad` | – | `{ above: x }` or `{ below: x }`, `x` can be an entity. Colors the tile yellow or red |
| `animation` | – | Soft motion, see [Animation](#animation-both-tiles) |
| `tap_action` | `more-info` | Home Assistant actions |

```yaml
type: custom:kpi-tile-card
entity: sensor.oil_level
name: Oil level
subline:
  attribute: days_left
  prefix: "lasts "
  suffix: " days"
bar:
  max: 3000
  marker: sensor.oil_reserve
warn: { below: 800 }
bad: { below: 500 }
grid_options:
  columns: 8
  rows: 3
```

With a trend line:

| Light | Dark |
|---|---|
| <img src="screenshots/trend-light.png" alt="KPI tiles with a trend line, light theme" width="420"> | <img src="screenshots/trend-unavailable-dark.png" alt="KPI tiles with a trend line, electricity price above the warning threshold, dark theme" width="420"> |

```yaml
type: custom:kpi-tile-card
entity: sensor.electricity_price
digits: 3
warn: { above: 0.3 }
trend:
  hours_to_show: 24
  color: blue
```

### Gauge tile (`custom:gauge-tile-card`)

One value as an open arc (270°, open at the bottom) with the icon inside; one card per value like the KPI tile,
with the same colors, thresholds, tap action and missing-value behaviour.

- **Layout** (`layout`): **normal** – arc centered, value and name below (default 4 × 2); from 3 rows a bigger arc
  and the sub line. **compact** – small arc left, name and value beside it (default 4 × 1).
- **Range:** values in % run from 0 to 100; for other units set `max` (also an entity) and `min`.
- **Marker** (optional): a line on the arc, e.g. a reserve or a target. No `marker`, no line.

| Light | Dark |
|---|---|
| <img src="screenshots/gauges-light.png" alt="Gauge tiles, normal and compact, light theme" width="420"> | <img src="screenshots/gauges-unavailable-dark.png" alt="Gauge tiles with warnings and a missing value, dark theme" width="420"> |

| Option | Default | Meaning |
|---|---|---|
| `entity` | – | The entity whose state is shown |
| `layout` | `normal` | `normal` or `compact` |
| `name`, `icon`, `unit`, `digits`, `color` | from the entity | as for the KPI tile |
| `icon_background` | `true` | Icon on a tinted circle |
| `min`, `max` | 0, for % 100 | Range of the arc; `max` can be an entity |
| `marker` | – | Line on the arc (number or entity) |
| `subline` | – | as for the KPI tile; normal layout from 3 rows only |
| `warn`, `bad` | – | `{ above: x }` or `{ below: x }`, `x` can be an entity |
| `animation` | – | Soft motion, see [Animation](#animation-both-tiles) |
| `tap_action` | `more-info` | Home Assistant actions |

```yaml
type: custom:gauge-tile-card
entity: sensor.battery_soc
marker: sensor.battery_reserve
warn: { below: 30 }
bad: { below: 15 }
```

### Animation (both tiles)

Soft motion, switched on per tile. **Off by default:** without `animation` nothing moves. The moving picture at the
very top shows it with changing values.

- **Values glide:** number, bar and arc run to a new value instead of jumping.
- **An effect in the background:** in the tile's color, behind the text, livelier with the value. It takes the
  warning or critical color with the tile.

| Light | Dark |
|---|---|
| <img src="screenshots/motion-light.png" alt="Tiles with effects in the background, light theme" width="420"> | <img src="screenshots/motion-dark.png" alt="Tiles with effects in the background, dark theme" width="420"> |

**In the editor** everything is in the group "Animation". At first there is only the switch "Soft motion"; the other
fields appear once it is on:

| Goal | Setting |
|---|---|
| No motion at all | "Soft motion" off (default) |
| No effect, but gliding values | "Effect in the background": *None, gliding values only* |
| An effect without gliding values | "Let values glide" off |
| A certain effect | pick it in the same field instead of *Automatic (fits the entity)* |
| An effect only when it matters | "Show the effect": *On warning or critical only* |

**In YAML** under `animation` (`animation: true` takes all defaults):

| Option | Default | Meaning |
|---|---|---|
| `effect` | `auto` | `auto`, `none` (gliding values only) or one from the next table |
| `intensity` | `subtle` | `subtle`, `normal`, `strong` |
| `when` | `always` | `always` or `alert`: effect only on warning or critical |
| `values` | `true` | Number, bar and arc glide |

| Effect | Automatic for | Behaviour |
|---|---|---|
| `flow` | power, current, data rate | light glides along lines, backwards for negative values |
| `cells` | energy (kWh) | cells fill like the bar; without `max` only a shimmer |
| `sun` | power with a solar icon, brightness | sun with a breathing glow, bigger with the value, none at 0 |
| `level` | battery, tank | liquid at the real fill level; needs % or `max` |
| `warmth` / `snow` | temperature from / below 3 °C | rising wisps / snow |
| `drops`, `rain`, `wind` | humidity, precipitation, wind | drops, rain, streaks |
| `bubbles`, `dust` | CO₂ and gas, particulates | bubbles, dust |
| `glow` | everything else | slow glow |

With a range (`bar: { max }`, for the gauge `max`) the effect follows the value most closely. Nothing moves with the
device's "reduce motion" setting; effects pause off screen.

```yaml
type: custom:kpi-tile-card
entity: sensor.solar_power
icon: mdi:solar-power
bar: { max: 10 }
animation:
  effect: auto
  intensity: subtle
```

### If something is missing

| Symptom | Cause |
|---|---|
| Tile greyed out, "Entity not found" | typo in `entity` |
| No bar | state is not a number, `max` is missing, or `trend` is set too (the trend wins) |
| No trend line | only 1 row high, a text state, or the entity has no history |
| Empty arc | unit is not % and `max` is missing |
| No sub line | KPI tile at 1 row, gauge tile compact or below 3 rows |
| Nothing moves | "Soft motion" off, or the device is set to reduce motion; sun, rain and wind rest at 0 |
| Glow instead of a level | unit is not % and `max` is missing |

---

## Development

```bash
npm install
npm run check        # lint, build, syntax check
npm test
npm run demo         # http://127.0.0.1:8777/demo/
npm run screenshots  # still pictures of this README
npm run clip         # the moving one (needs img2webp)
```

A release is built when a tag `vX.Y.Z` matching `package.json` is pushed; the notes come from `CHANGELOG.md`.
