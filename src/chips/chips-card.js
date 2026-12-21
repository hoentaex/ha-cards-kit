// custom:cards-kit-chips – a row of small chips, in a section or as the view's header card. Alignment start, center, end
// or justify; wrap or swipe when there are too many; every chip as tall as the tallest one shown.
import { langOf } from "../shared.js";
import { ALIGNMENTS, chipEntities, computeChip, justifyOf, rowTall } from "./chip.js";
import { fireAction, makeChip, updateChip } from "./element.js";
import { ROW_STYLE } from "./styles.js";
import "./editor.js";

const EMPTY = { de: "Chips hinzufügen", en: "Add chips" };

export class ChipsCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._sig = "";
  }

  static getConfigElement() {
    return document.createElement("cards-kit-chips-editor");
  }

  /** A new card starts with the weather and the first numeric sensor that has a unit. */
  static getStubConfig(hass) {
    const states = hass?.states || {};
    const ids = Object.keys(states);
    const weather = ids.find((k) => k.startsWith("weather."));
    const sensor = ids.find(
      (k) =>
        k.startsWith("sensor.") &&
        states[k].attributes?.unit_of_measurement &&
        Number.isFinite(Number(states[k].state)),
    );
    return { chips: [weather, sensor].filter(Boolean).map((entity) => ({ entity })) };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    if (config.chips !== undefined && !Array.isArray(config.chips)) throw new Error("chips must be a list");
    if (config.alignment !== undefined && !ALIGNMENTS.includes(config.alignment))
      throw new Error(`alignment must be one of ${ALIGNMENTS.join(", ")}`);
    this._config = { ...config, chips: (config.chips || []).filter((c) => c && typeof c === "object") };
    this._build();
    this._sig = "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    const sig = this._signature();
    if (sig !== this._sig) {
      this._sig = sig;
      this._render();
    }
  }

  get hass() {
    return this._hass;
  }

  /** Set by Home Assistant while the dashboard is edited: then hidden chips and an all-hidden card stay visible. */
  set preview(v) {
    this._preview = !!v;
    this._render();
  }

  get preview() {
    return this._preview;
  }

  getCardSize() {
    return 1;
  }

  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 3 };
  }

  /** The chip elements, once per config: a spacer only at alignment start (elsewhere it would undo the alignment). */
  _build() {
    const c = this._config;
    const align = c.alignment || "start";
    this.shadowRoot.innerHTML = `<style>${ROW_STYLE}</style><div class="wrap"><div class="row"></div></div>`;
    this._wrap = this.shadowRoot.querySelector(".wrap");
    this._row = this.shadowRoot.querySelector(".row");
    this._items = [];
    c.chips.forEach((chip, i) => {
      if (chip.type === "spacer") {
        if (align !== "start") return;
        const sp = document.createElement("span");
        sp.className = "sp";
        this._row.append(sp);
        return;
      }
      const el = makeChip();
      el.dataset.i = String(i);
      this._row.append(el);
      this._items.push({ el, config: chip });
    });
    this._row.addEventListener("click", (ev) => this._tap(ev));
    this._row.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        this._tap(ev);
      }
    });
  }

  /** Re-render only when a state a chip reads (or the language) changed. */
  _signature() {
    const st = this._hass?.states || {};
    const ids = (this._config?.chips || []).flatMap(chipEntities);
    return [
      this._hass?.locale?.language,
      this._hass?.language,
      ...ids.map((id) => `${id}=${st[id]?.state}@${st[id]?.last_updated ?? ""}`),
    ].join("|");
  }

  _render() {
    if (!this._config || !this._hass || !this._row) return;
    const c = this._config;
    const chips = this._items.map(({ el, config }) => {
      const ch = computeChip(config, this._hass);
      if (this._preview) ch.hidden = false;
      updateChip(el, ch, config, this._hass);
      return ch;
    });
    this._wrap.className = `wrap${c.pulse ? " pulse" : ""}`;
    this._row.className = ["row", c.overflow === "scroll" ? "scroll" : "", rowTall(chips) ? "tall" : ""]
      .filter(Boolean)
      .join(" ");
    this._row.style.setProperty("--al", justifyOf(c.alignment));
    let empty = this.shadowRoot.querySelector(".empty");
    if (!this._items.length && this._preview !== false) {
      if (!empty) {
        empty = document.createElement("div");
        empty.className = "empty";
        this._wrap.append(empty);
      }
      empty.textContent = EMPTY[langOf(this._hass, c)];
    } else empty?.remove();
    // Every chip hidden: the card hides itself, so the section shows no empty row (not while editing).
    const allHidden = !this._preview && chips.length > 0 && chips.every((ch) => ch.hidden);
    if (this.hidden !== allHidden) {
      this.hidden = allHidden;
      this.dispatchEvent(
        new CustomEvent("card-visibility-changed", { detail: { value: !allHidden }, bubbles: true, composed: true }),
      );
    }
  }

  _tap(ev) {
    const el = ev.composedPath().find((n) => n?.classList?.contains("chip"));
    if (!el?.classList.contains("act")) return;
    const item = this._items.find((it) => it.el === el);
    if (item) fireAction(this, item.config);
  }
}

if (!customElements.get("cards-kit-chips")) customElements.define("cards-kit-chips", ChipsCard);
