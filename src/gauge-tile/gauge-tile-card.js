// custom:cards-kit-gauge-tile – one value as an open arc: normal (arc centered, value and name below) or compact.
import { computeGauge, gaugeHTML, gaugeRows, gridOptionsOf } from "./gauge.js";
import { Motion } from "../motion/layer.js";
import { patch } from "../motion/patch.js";
import { MOTION_STYLE } from "../motion/styles.js";
import { STYLE } from "./styles.js";
import "./editor.js";

const DEFAULT_TAP = { action: "more-info" };

export class GaugeTileCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._sig = "";
  }

  static getConfigElement() {
    return document.createElement("cards-kit-gauge-tile-editor");
  }

  /** A new card starts with the first sensor in %, else the first numeric sensor with a unit. */
  static getStubConfig(hass) {
    const states = hass?.states || {};
    const ids = Object.keys(states).filter((k) => k.startsWith("sensor.") && Number.isFinite(Number(states[k].state)));
    const unit = (k) => states[k].attributes?.unit_of_measurement;
    return { entity: ids.find((k) => unit(k) === "%") || ids.find((k) => unit(k)) || "" };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    this._config = { ...config };
    this._sig = "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    const sig = this._signature();
    if (sig !== this._sig) {
      this._sig = sig;
      this._render();
    } else if (this._icon) this._icon.hass = hass;
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return gaugeRows(this._config);
  }

  getGridOptions() {
    return gridOptionsOf(this._config);
  }

  connectedCallback() {
    if (!this._timer)
      this._timer = setInterval(() => {
        if (this._config?.subline?.last_changed) this._render();
      }, 60_000);
    this._motion?.connect();
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    this._timer = null;
    this._motion?.disconnect();
  }

  /** Re-render only when a state the tile reads (or the language) changed. */
  _signature() {
    const c = this._config || {};
    const st = this._hass?.states || {};
    const ids = [
      c.entity,
      c.subline?.entity,
      c.min,
      c.max,
      c.marker,
      c.warn?.above,
      c.warn?.below,
      c.bad?.above,
      c.bad?.below,
    ];
    const parts = ids
      .filter((v) => typeof v === "string" && v.includes("."))
      .map((id) => `${id}=${st[id]?.state}@${st[id]?.last_updated ?? ""}`);
    const main = st[c.entity];
    if (main && c.subline?.attribute) parts.push(JSON.stringify(main.attributes?.[c.subline.attribute] ?? null));
    return [this._hass?.locale?.language, this._hass?.language, ...parts].join("|");
  }

  _tap() {
    return this._config.tap_action || DEFAULT_TAP;
  }

  _render() {
    if (!this._config || !this._hass) return;
    const g = computeGauge(this._config, this._hass);
    const act = !g.na && this._tap().action !== "none";
    const cls = [g.layout, g.big ? "big" : "", g.level, g.na ? "na" : "", act ? "act" : ""].filter(Boolean).join(" ");
    if (!this._card) {
      this.shadowRoot.innerHTML = `<style>${STYLE}${MOTION_STYLE}</style><ha-card></ha-card>`;
      this._card = this.shadowRoot.querySelector("ha-card");
      this._motion = new Motion(this._card, ".gv");
      this._card.addEventListener("click", () => this._action());
      this._card.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          this._action();
        }
      });
    }
    this._card.className = cls;
    this._card.style.setProperty("--c", g.color);
    patch(this._card, gaugeHTML(g));
    if (act) {
      this._card.setAttribute("tabindex", "0");
      this._card.setAttribute("role", "button");
    } else {
      this._card.removeAttribute("tabindex");
      this._card.removeAttribute("role");
    }
    this._icon = this._icon || document.createElement("ha-state-icon");
    this._icon.hass = this._hass;
    this._icon.stateObj = g.stateObj;
    this._icon.icon = g.icon || undefined;
    const gi = this._card.querySelector(".gi");
    if (this._icon.parentNode !== gi) gi.append(this._icon);
    this._motion.update(this._config, this._hass, g, g.layout === "normal");
  }

  _action() {
    if (!this._card.classList.contains("act")) return;
    const config = { entity: this._config.entity, tap_action: this._tap() };
    this.dispatchEvent(
      new CustomEvent("hass-action", { detail: { config, action: "tap" }, bubbles: true, composed: true }),
    );
  }
}

if (!customElements.get("cards-kit-gauge-tile")) customElements.define("cards-kit-gauge-tile", GaugeTileCard);
// The name up to v0.5.0, kept so existing dashboards keep working. Only taken while no other card uses it; the
// pickers offer the new name.
if (!customElements.get("gauge-tile-card")) customElements.define("gauge-tile-card", class extends GaugeTileCard {});
