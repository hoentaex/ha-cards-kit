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

- **[KPI-Kachel](#kpi-kachel-customcards-kit-kpi-tile):** ein Wert groß, dazu Unterzeile und Balken oder Trendlinie.
- **[Bogen-Kachel](#bogen-kachel-customcards-kit-gauge-tile):** ein Wert als offener Bogen, normal oder kompakt.
- **[Animation](#animation-beide-kacheln):** auf Wunsch sanfte Bewegung für beide, Standard ist aus.
- **[Chips](#chips-customcards-kit-chips-und-customcards-kit-chip-badge):** kleine Pillen in einer Reihe oder einzeln in der
  Badge-Zeile.
- **[Buttons](#buttons-customcards-kit-button-und-customcards-kit-button-bar):** schalten, auf Seiten verlinken oder mehrere
  Ziele in einer Leiste.

Alles lässt sich im grafischen Editor einstellen, auf Deutsch und Englisch. Look und Farben passen zu den
Schwesterkarten
[Oil Overview](https://github.com/hoentaex/ha-oil-overview-card),
[Energy Overview](https://github.com/hoentaex/ha-energy-overview-card),
[Central Heating](https://github.com/hoentaex/ha-central-heating-card) und
[Tibber Battery](https://github.com/hoentaex/ha-tibber-battery-card).

> [!WARNING]
> **Privates Hobbyprojekt.** Die Karten sind für meine eigene Installation entstanden und werden in der Freizeit
> gepflegt. Es gibt keine Gewährleistung und keinen Support: **Die Nutzung erfolgt auf eigene Gefahr.**
> Kacheln und Chips zeigen Zustände an; geschaltet wird nur über Buttons und selbst eingestellte Aktionen.

### Installation

**Über den Marketplace:**

[![Repository im Marketplace öffnen](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=hoentaex&repository=ha-cards-kit&category=plugin)

oder von Hand: **Marketplace → ⋮ → Benutzerdefinierte Repositories** → `https://github.com/hoentaex/ha-cards-kit`,
Typ **Dashboard** → *Cards Kit* installieren → Browser neu laden.

**Manuell:** `ha-cards-kit.js` aus dem [letzten Release](https://github.com/hoentaex/ha-cards-kit/releases/latest)
nach `/config/www/` kopieren, unter **Einstellungen → Dashboards → ⋮ → Ressourcen** `/local/ha-cards-kit.js` als
**JavaScript-Modul** eintragen, Browser neu laden.

In der Karten- und Badge-Auswahl beginnen alle Namen mit „Cards Kit“; danach suchen zeigt das ganze Kit.

Benötigt Home Assistant 2024.11 oder neuer. Was sich je Version geändert hat, steht im [Changelog](CHANGELOG.md).

Alle Karten heißen seit v0.5.1 `cards-kit-…`, damit sie nicht mit Karten anderer Projekte zusammenstoßen. Die alten
Namen `custom:kpi-tile-card` und `custom:gauge-tile-card` funktionieren weiter, solange keine andere Karte sie
belegt; für neue Karten besser die neuen Namen nehmen.

### KPI-Kachel (`custom:cards-kit-kpi-tile`)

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
type: custom:cards-kit-kpi-tile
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
type: custom:cards-kit-kpi-tile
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

### Bogen-Kachel (`custom:cards-kit-gauge-tile`)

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
type: custom:cards-kit-gauge-tile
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
type: custom:cards-kit-kpi-tile
entity: sensor.pv_leistung
icon: mdi:solar-power
bar: { max: 10 }
animation:
  effect: auto
  intensity: subtle
```

### Chips (`custom:cards-kit-chips` und `custom:cards-kit-chip-badge`)

Kleine Pillen im Look der Kacheln: der runde, getönte Icon-Punkt, daneben der Wert. Auf Wunsch steht der Name als
zweite Zeile darüber. Es gibt sie an drei Plätzen:

| Platz | Karte | Ausrichtung |
|---|---|---|
| Reihe in einer Sektion | `custom:cards-kit-chips`, über die volle Breite | Links, Mitte, Rechts, Verteilt |
| Reihe oben in der Ansicht, wo sonst Überschrift und Badges stehen | dieselbe Karte als Kopfzeilen-Karte | Links, Mitte, Rechts, Verteilt |
| Einzeln in der Badge-Zeile, neben den Badges von Home Assistant | `custom:cards-kit-chip-badge` | legt Home Assistant fest (Links, Mitte oder Responsiv) |

| Hell | Dunkel |
|---|---|
| <img src="screenshots/chips-light.png" alt="Chips als Kopfzeile, in einer Sektion, in vier Ausrichtungen und als Badges, helles Theme" width="420"> | <img src="screenshots/chips-dark.png" alt="Chips als Kopfzeile, in einer Sektion, in vier Ausrichtungen und als Badges, dunkles Theme" width="420"> |

- **Gleiche Höhe:** Hat ein sichtbarer Chip der Reihe zwei Zeilen, werden alle Chips dieser Reihe gleich hoch
  (44 statt 36 px). Als Badge bleibt ein Chip immer 36 px hoch wie die Badges von Home Assistant; der Name steht dann
  klein über dem Wert.
- **Warnen wie die Kachel:** `warn` und `bad` färben Rand, Hintergrund und Wert. Neben `above` und `below` geht auch
  `state` (z. B. `on` oder eine Liste).
- **Nur bei Bedarf:** `show: active` zeigt einen Chip nur, wenn die Entity aktiv ist (an, offen, zuhause …),
  `show: alert` nur bei Warnung oder kritisch. Der Chip faltet sich weich weg, die anderen rücken nach. Sind alle
  Chips einer Karte versteckt, verschwindet die ganze Karte. Beim Bearbeiten des Dashboards bleibt alles sichtbar.
- **Aus und fehlend:** Aus (Licht aus, Tür zu) wird der Icon-Punkt grau. Ohne Wert steht „–“ im ausgegrauten Chip.
- **Pulsieren** (`pulse: true`, Standard aus): ein sanfter Ring um Chips mit Warnung, alle 4 s, kritisch alle 3 s.
  Steht still bei „Bewegung reduzieren“.

**Im Editor** stellt die Karte oben Ausrichtung, „Zu viele Chips“ (umbrechen oder seitlich wischen) und das Pulsieren
ein. Darunter liegen die Chips als Liste: hinzufügen, per Stift in einem Dialog bearbeiten, an den Griffen sortieren,
löschen. Die Liste braucht Home Assistant 2025.7 oder neuer; ältere Versionen zeigen dort YAML. Das Badge hat ein
einfaches Formular mit denselben Feldern.

**Reihe in YAML:**

| Option | Standard | Bedeutung |
|---|---|---|
| `chips` | – | Liste der Chips (Tabelle unten) |
| `alignment` | `start` | `start`, `center`, `end`, `justify` (verteilt) |
| `overflow` | `wrap` | `wrap` (umbrechen) oder `scroll` (seitlich wischen) |
| `pulse` | `false` | sanfter Ring um Chips mit Warnung |

**Ein Chip** (in `chips` oder als Badge; beim Badge steht `pulse` direkt dabei):

| Option | Standard | Bedeutung |
|---|---|---|
| `entity` | – | ohne Entity ist der Chip eine Aktion mit Icon und Name (z. B. ein Menü) |
| `name`, `icon`, `color` | aus der Entity | Farbe automatisch nach Geräteklasse oder Bereich, sonst ein Farbname oder CSS |
| `show_name` | `false` | Name als zweite Zeile über dem Wert |
| `show_state` | `true` | `false`: nur Icon, mit `show_name` nur der Name |
| `unit`, `digits` | aus der Entity | Einheit und Nachkommastellen |
| `show` | `always` | `always`, `active`, `alert` |
| `warn`, `bad` | – | `{ above: x }`, `{ below: x }` (Zahl oder Entity) oder `{ state: on }` |
| `tap_action` | `more-info` | ohne Entity `none` |
| `type: spacer` | – | Abstand: schiebt die folgenden Chips nach rechts (nur bei `alignment: start`) |

Eine Wetter-Entity zeigt die Temperatur.

```yaml
# Reihe in einer Sektion
type: custom:cards-kit-chips
alignment: justify
pulse: true
chips:
  - entity: weather.home
  - entity: sensor.strompreis
    show_name: true
    digits: 2
    warn: { above: 0.30 }
  - entity: binary_sensor.fenster
    show_name: true
    show: active
    warn: { state: "on" }
  - icon: mdi:dots-vertical
    tap_action: { action: navigate, navigation_path: /dashboard-menu }
```

```yaml
# Dieselbe Reihe oben in der Ansicht (Sektionen-Ansicht, Raw-Konfigurationseditor)
header:
  card:
    type: custom:cards-kit-chips
    alignment: end
    chips:
      - entity: weather.home

# Ein einzelner Chip in der Badge-Zeile
badges:
  - type: custom:cards-kit-chip-badge
    entity: sensor.strompreis
    show_name: true
    warn: { above: 0.30 }
    pulse: true
```

### Buttons (`custom:cards-kit-button` und `custom:cards-kit-button-bar`)

Zum Schalten und zum Verlinken, dort, wo die Kachel-Karte von Home Assistant nicht reicht. Aufbau und Schriftgrößen
sind die der KPI-Kachel: Name klein, Wert groß.

| Hell | Dunkel |
|---|---|
| <img src="screenshots/buttons-light.png" alt="Buttons" width="420"> | <img src="screenshots/buttons-dark.png" alt="Buttons" width="420"> |

- **Schalter** (`look: switch`): Die ganze Kachel schaltet. An = volle Farbe, mit `active: icon` nur das Icon. Bei
  Licht steht die Helligkeit, bei Lüftern die Stufe in %.
- **Link** (`look: link`): führt auf eine Seite und zeigt einen Wert davon. Ab 2 Reihen mit großem Motiv, bei 1 Reihe
  mit Pfeil. Ohne Wert rückt der Name an dessen Platz.
- **Halten** (`hold: true`): löst erst nach 1 Sekunde aus, die Farbe läuft dabei durch. Kurzes Tippen zeigt nur den
  Hinweis.
- **Leiste** (`cards-kit-button-bar`): mehrere Einträge in einer Karte, die Markierung gleitet zum aktiven.

**Button:**

| Option | Standard | Bedeutung |
|---|---|---|
| `look` | automatisch | `switch` oder `link`; ohne Angabe `link` bei einer Aktion `navigate` oder `url` |
| `entity` | – | beim Link optional, für den Wert |
| `name`, `icon`, `color` | aus der Entity | Farbname oder CSS |
| `active` | `fill` | Schalter an: `fill` (volle Farbe) oder `icon` |
| `hold` | `false` | nur durch 1 Sekunde Halten auslösen |
| `show_state` | `true` | `false`: ohne Wert, nur der Name |
| `unit`, `digits` | aus der Entity | Einheit und Nachkommastellen |
| `subline` | – | nur Link ab 2 Reihen, wie bei der KPI-Kachel |
| `tap_action` | siehe unten | jede Aktion von Home Assistant |

Ohne `tap_action` schaltet ein Schalter um (Licht, Schalter, Lüfter, Szene, Skript, Taste …). **Schlösser, Rollläden,
Tore und Ventile** schalten so nur zusammen mit `hold: true`, sonst öffnet Tippen die Details.

**Prüfungen (nur Link):** Ein Link-Button kann zeigen, ob auf der Zielseite alles in Ordnung ist. Die schlimmste Meldung
gewinnt, weitere stehen als „+1“ dabei.

| Hell | Dunkel |
|---|---|
| <img src="screenshots/status-light.png" alt="Buttons mit Prüfungen" width="420"> | <img src="screenshots/status-dark.png" alt="Buttons mit Prüfungen" width="420"> |

| Option | Standard | Bedeutung |
|---|---|---|
| `checks` | – | Liste der Prüfungen, siehe unten |
| `alert` | `band` | `band`: Meldeband mit Grund und Dauer, immer gleich hoch; `motif`: Warnzeichen statt Motiv, der Grund ersetzt den Wert |
| `pulse` | `false` | sanfter Ring um den Button, nur bei „kritisch“ |

| In einer Prüfung | Bedeutung |
|---|---|
| `entity` | was geprüft wird |
| `ok` | Zustand, der in Ordnung ist (oder eine Liste); jeder andere ist ein Problem |
| `level` | Stufe, wenn `ok` nicht zutrifft: `hint`, `warn` oder `bad` (Standard) |
| `hint`, `warn`, `bad` | Schwelle `{ above }`, `{ below }` oder `{ state }`, wie bei den Chips |
| `text` | kurzer Grund, sonst der Name der Entity |

- „Nicht verfügbar“, „unbekannt“ und nicht gefundene Entities zählen immer als Warnung, nie als in Ordnung.
- Warnung und kritisch färben den Button wie die KPI- und Bogen-Kachel, ein Hinweis lässt ihn neutral.
- Bei 1 Reihe ist kein Platz für das Band: Dort ersetzen Warnzeichen und Grund immer Icon und Wert.
- Die Dauer zählt ab der letzten Zustandsänderung. Nach einem Neustart von Home Assistant beginnt sie neu. Bei Schwellen auf
  Zahlen steht stattdessen der Messwert.

```yaml
type: custom:cards-kit-button
name: Netzwerk
icon: mdi:network
color: grey
alert: band
pulse: true
checks:
  - entity: sensor.gateway_status
    ok: up
    text: Gateway offline
  - entity: sensor.internet_ping
    warn: { above: 100 }
    text: Internet langsam
tap_action: { action: navigate, navigation_path: /haus/netzwerk }
```

**Leiste:** `color` und die Liste `items`. Ein Eintrag hat `name`, `icon`, `color`, `entity`, `state`, `tap_action`:

| Eintrag | Einstellung | Markiert, wenn |
|---|---|---|
| Seite | `tap_action` mit `navigate` | die Seite offen ist (oder eine andere Ansicht desselben Dashboards, die nicht in der Leiste steht) |
| Option | `entity: input_select.…` und `state` | sie gewählt ist; Tippen wählt sie |
| Szene | `entity: scene.…` | sie die zuletzt benutzte der Leiste ist, auch wenn danach etwas verstellt wurde |
| Schalter | `entity` | er an ist |

```yaml
# Schalter
type: custom:cards-kit-button
entity: light.wohnzimmer
icon: mdi:sofa

# Link mit Wert der Zielseite
type: custom:cards-kit-button
entity: sensor.vorlauf
name: Heizung
icon: mdi:fire
subline: Vorlauf
tap_action: { action: navigate, navigation_path: /haus/heizung }

# Garagentor, nur durch Halten
type: custom:cards-kit-button
entity: cover.garage
hold: true

# Leiste
type: custom:cards-kit-button-bar
color: purple
items:
  - name: Start
    icon: mdi:home
    tap_action: { action: navigate, navigation_path: /haus/start }
  - entity: input_select.modus
    state: Film
    icon: mdi:movie-open
  - entity: scene.nacht
    icon: mdi:weather-night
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
| Chip fehlt | `show: active` und die Entity ist aus, oder `show: alert` ohne Warnung |
| Chip-Karte ganz weg | alle Chips sind gerade versteckt (`show`) |
| „Abstand“ wirkt nicht | er wirkt nur bei Ausrichtung Links |
| Liste der Chips oder der Leiste im Editor als YAML | Home Assistant älter als 2025.7 |
| Button öffnet Details, statt zu schalten | Schloss, Rollladen oder Tor ohne `hold: true` |

---

## English

Small single-purpose cards, all in **one** file:

- **[KPI tile](#kpi-tile-customcards-kit-kpi-tile):** one value large, with a sub line and a bar or a trend line.
- **[Gauge tile](#gauge-tile-customcards-kit-gauge-tile):** one value as an open arc, normal or compact.
- **[Animation](#animation-both-tiles):** optional soft motion for both, off by default.
- **[Chips](#chips-customcards-kit-chips-and-customcards-kit-chip-badge):** small pills in a row, or single ones in the badge row.
- **[Buttons](#buttons-customcards-kit-button-and-customcards-kit-button-bar):** switch, link to pages, or several targets in one bar.

Everything can be set in the visual editor, in English and German. Look and colors match the sibling cards linked
above.

> [!WARNING]
> **Private hobby project**, built for my own installation and maintained in spare time, without warranty or
> support: **use at your own risk.** Tiles and chips show states; only buttons and actions
> you set yourself switch anything.

### Installation

**Via the Marketplace:**

[![Open this repository in the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=hoentaex&repository=ha-cards-kit&category=plugin)

or by hand: **Marketplace → ⋮ → Custom repositories** → `https://github.com/hoentaex/ha-cards-kit`, type
**Dashboard** → install *Cards Kit* → reload the browser.

**Manually:** copy `ha-cards-kit.js` from the [latest release](https://github.com/hoentaex/ha-cards-kit/releases/latest)
to `/config/www/`, add `/local/ha-cards-kit.js` as a **JavaScript module** under **Settings → Dashboards → ⋮ →
Resources**, reload the browser.

In the card and badge pickers every name starts with "Cards Kit"; search for it to see the whole kit.

Needs Home Assistant 2024.11 or newer. The [changelog](CHANGELOG.md) lists what changed in each version.

Since v0.5.1 every card is named `cards-kit-…`, so it cannot clash with cards of other projects. The old names
`custom:kpi-tile-card` and `custom:gauge-tile-card` keep working while no other card takes them; new cards should use
the new names.

### KPI tile (`custom:cards-kit-kpi-tile`)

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
type: custom:cards-kit-kpi-tile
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
type: custom:cards-kit-kpi-tile
entity: sensor.electricity_price
digits: 3
warn: { above: 0.3 }
trend:
  hours_to_show: 24
  color: blue
```

### Gauge tile (`custom:cards-kit-gauge-tile`)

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
type: custom:cards-kit-gauge-tile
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
type: custom:cards-kit-kpi-tile
entity: sensor.solar_power
icon: mdi:solar-power
bar: { max: 10 }
animation:
  effect: auto
  intensity: subtle
```

### Chips (`custom:cards-kit-chips` and `custom:cards-kit-chip-badge`)

Small pills in the look of the tiles: the round tinted icon dot, the value beside it. Optionally the name sits above
it as a second line. They come in three places:

| Place | Card | Alignment |
|---|---|---|
| A row in a section | `custom:cards-kit-chips`, full width | left, center, right, spread |
| A row at the top of the view, where heading and badges sit | the same card as the header card | left, center, right, spread |
| Single chips in the badge row, next to Home Assistant's badges | `custom:cards-kit-chip-badge` | set by Home Assistant (left, center or responsive) |

| Light | Dark |
|---|---|
| <img src="screenshots/chips-light.png" alt="Chips as the header, in a section, in four alignments and as badges, light theme" width="420"> | <img src="screenshots/chips-dark.png" alt="Chips as the header, in a section, in four alignments and as badges, dark theme" width="420"> |

- **Same height:** when a shown chip of the row has two lines, every chip of that row takes that height (44 instead
  of 36 px). As a badge a chip stays 36 px like Home Assistant's badges; the name is then small above the value.
- **Warnings as on the tile:** `warn` and `bad` tint border, background and value. Besides `above` and `below` there
  is `state` (e.g. `on`, or a list).
- **Only when needed:** `show: active` shows a chip only while its entity is active (on, open, home …), `show: alert`
  only on warning or critical. The chip folds away softly and the others move up. When every chip of a card is
  hidden, the whole card goes. While the dashboard is edited, everything stays visible.
- **Off and missing:** off (light off, door closed) greys the icon dot. Without a value the greyed chip shows "–".
- **Pulse** (`pulse: true`, off by default): a soft ring around chips with a warning, every 4 s, critical every 3 s.
  Still with "reduce motion".

**In the editor** the card sets the alignment, "Too many chips" (wrap or swipe sideways) and the pulse at the top.
Below, the chips are a list: add, edit in a dialog with the pencil, sort by the handles, delete. The list needs Home
Assistant 2025.7 or newer; older versions show YAML there. The badge has a simple form with the same fields.

**Row in YAML:**

| Option | Default | Meaning |
|---|---|---|
| `chips` | – | list of chips (table below) |
| `alignment` | `start` | `start`, `center`, `end`, `justify` (spread) |
| `overflow` | `wrap` | `wrap` or `scroll` (swipe sideways) |
| `pulse` | `false` | soft ring around chips with a warning |

**One chip** (in `chips` or as a badge; a badge takes `pulse` itself):

| Option | Default | Meaning |
|---|---|---|
| `entity` | – | without an entity the chip is an action with icon and name (e.g. a menu) |
| `name`, `icon`, `color` | from the entity | color by device class or domain, else a color name or CSS |
| `show_name` | `false` | the name as a second line above the value |
| `show_state` | `true` | `false`: icon only, with `show_name` the name only |
| `unit`, `digits` | from the entity | unit and decimals |
| `show` | `always` | `always`, `active`, `alert` |
| `warn`, `bad` | – | `{ above: x }`, `{ below: x }` (a number or an entity) or `{ state: on }` |
| `tap_action` | `more-info` | `none` without an entity |
| `type: spacer` | – | pushes the following chips to the right (at `alignment: start` only) |

A weather entity shows its temperature.

```yaml
# A row in a section
type: custom:cards-kit-chips
alignment: justify
pulse: true
chips:
  - entity: weather.home
  - entity: sensor.electricity_price
    show_name: true
    digits: 2
    warn: { above: 0.30 }
  - entity: binary_sensor.windows
    show_name: true
    show: active
    warn: { state: "on" }
  - icon: mdi:dots-vertical
    tap_action: { action: navigate, navigation_path: /dashboard-menu }
```

```yaml
# The same row at the top of the view (sections view, raw configuration editor)
header:
  card:
    type: custom:cards-kit-chips
    alignment: end
    chips:
      - entity: weather.home

# A single chip in the badge row
badges:
  - type: custom:cards-kit-chip-badge
    entity: sensor.electricity_price
    show_name: true
    warn: { above: 0.30 }
    pulse: true
```

### Buttons (`custom:cards-kit-button` and `custom:cards-kit-button-bar`)

For switching and linking where Home Assistant's tile card is not enough. Structure and font sizes are those of the KPI
tile: small name, large value.

| Light | Dark |
|---|---|
| <img src="screenshots/buttons-light.png" alt="Buttons" width="420"> | <img src="screenshots/buttons-dark.png" alt="Buttons" width="420"> |

- **Switch** (`look: switch`): the whole tile switches. On = full color, with `active: icon` only the icon. Lights show
  their brightness, fans their speed in %.
- **Link** (`look: link`): leads to a page and shows a value of it. A large motif from 2 rows, an arrow at 1 row.
  Without a value the name takes its place.
- **Hold** (`hold: true`): only runs after 1 second, the color runs through meanwhile. A short tap just shows the hint.
- **Bar** (`cards-kit-button-bar`): several entries in one card, the marker glides to the active one.

**Button:**

| Option | Default | Meaning |
|---|---|---|
| `look` | automatic | `switch` or `link`; if not set, `link` for a `navigate` or `url` action |
| `entity` | – | optional for a link, for its value |
| `name`, `icon`, `color` | from the entity | color name or CSS |
| `active` | `fill` | switch when on: `fill` (full color) or `icon` |
| `hold` | `false` | only run by holding for 1 second |
| `show_state` | `true` | `false`: no value, the name only |
| `unit`, `digits` | from the entity | unit and decimals |
| `subline` | – | link from 2 rows only, as on the KPI tile |
| `tap_action` | see below | any Home Assistant action |

Without `tap_action` a switch toggles (light, switch, fan, scene, script, button …). **Locks, covers and valves** only
do so together with `hold: true`, else a tap opens the details.

**Checks (link only):** a link button can show whether all is well on its page. The worst one is shown, further ones as
"+1".

| Light | Dark |
|---|---|
| <img src="screenshots/status-light.png" alt="Buttons with checks" width="420"> | <img src="screenshots/status-dark.png" alt="Buttons with checks" width="420"> |

| Option | Default | Meaning |
|---|---|---|
| `checks` | – | list of checks, see below |
| `alert` | `band` | `band`: a band with reason and duration, always the same height; `motif`: a warning sign in place of the motif, the reason in place of the value |
| `pulse` | `false` | a soft ring around the button, only while critical |

| In a check | Meaning |
|---|---|
| `entity` | what is checked |
| `ok` | the state that is fine (or a list); any other is a problem |
| `level` | level when `ok` does not match: `hint`, `warn` or `bad` (default) |
| `hint`, `warn`, `bad` | threshold `{ above }`, `{ below }` or `{ state }`, as on the chips |
| `text` | short reason, else the entity's name |

- Unavailable, unknown and missing entities always count as a warning, never as fine.
- Warning and critical color the button like the KPI and gauge tiles, a hint keeps it neutral.
- At 1 row there is no room for the band: sign and reason always take the place of icon and value.
- The duration counts from the last state change and starts anew when Home Assistant restarts. For thresholds on numbers the
  reading is shown instead.

```yaml
type: custom:cards-kit-button
name: Network
icon: mdi:network
color: grey
alert: band
pulse: true
checks:
  - entity: sensor.gateway_status
    ok: up
    text: Gateway offline
  - entity: sensor.internet_ping
    warn: { above: 100 }
    text: Slow internet
tap_action: { action: navigate, navigation_path: /home/network }
```

**Bar:** `color` and the list `items`. An entry has `name`, `icon`, `color`, `entity`, `state`, `tap_action`:

| Entry | Setting | Marked when |
|---|---|---|
| Page | `tap_action` with `navigate` | the page is open (or another view of that dashboard that is not in the bar) |
| Option | `entity: input_select.…` and `state` | it is selected; a tap selects it |
| Scene | `entity: scene.…` | it was used last of those in the bar, even if something changed since |
| Switch | `entity` | it is on |

```yaml
# Switch
type: custom:cards-kit-button
entity: light.living_room
icon: mdi:sofa

# Link with a value of the page
type: custom:cards-kit-button
entity: sensor.flow_temperature
name: Heating
icon: mdi:fire
subline: Flow
tap_action: { action: navigate, navigation_path: /home/heating }

# Garage door, only by holding
type: custom:cards-kit-button
entity: cover.garage_door
hold: true

# Bar
type: custom:cards-kit-button-bar
color: purple
items:
  - name: Home
    icon: mdi:home
    tap_action: { action: navigate, navigation_path: /home/start }
  - entity: input_select.mode
    state: Movie
    icon: mdi:movie-open
  - entity: scene.night
    icon: mdi:weather-night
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
| A chip is missing | `show: active` and the entity is off, or `show: alert` without a warning |
| The chips card is gone | every chip is hidden right now (`show`) |
| The spacer does nothing | it only works at alignment left |
| The list of the chips or the bar in the editor is YAML | Home Assistant older than 2025.7 |
| A button opens the details instead of switching | a lock or cover without `hold: true` |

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
