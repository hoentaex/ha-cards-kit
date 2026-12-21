// custom:cards-kit-chip-badge – one chip in Home Assistant's badge row, next to its own badges. Always 36 px like them; where
// the row sits (left, center, beside the heading) is the view's setting. `show` hides the badge (not while editing).
import { computeChip } from "./chip.js";
import { fireAction, makeChip, updateChip } from "./element.js";
import { BADGE_STYLE } from "./styles.js";
import "./editor.js";

export class ChipBadge extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" }).innerHTML = `<style>${BADGE_STYLE}</style><span class="wrap"></span>`;
    this._wrap = this.shadowRoot.querySelector(".wrap");
    this._chip = makeChip();
    this._wrap.append(this._chip);
    this._chip.addEventListener("click", () => this._tap());
    this._chip.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        this._tap();
      }
    });
    this._sig = "";
  }

  static getConfigElement() {
    return document.createElement("cards-kit-chip-badge-editor");
  }

  static getStubConfig(hass) {
    const states = hass?.states || {};
    const id =
      Object.keys(states).find(
        (k) =>
          k.startsWith("sensor.") &&
          states[k].attributes?.unit_of_measurement &&
          Number.isFinite(Number(states[k].state)),
      ) || "";
    return { entity: id };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    this._config = { ...config };
    this._sig = "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    const c = this._config || {};
    const st = hass?.states || {};
    const sig = [hass?.locale?.language, ...[c.entity, c.warn?.above, c.warn?.below, c.bad?.above, c.bad?.below]]
      .map((id) => (typeof id === "string" && id.includes(".") ? `${id}=${st[id]?.state}@${st[id]?.last_updated}` : id))
      .join("|");
    if (sig !== this._sig) {
      this._sig = sig;
      this._render();
    }
  }

  get hass() {
    return this._hass;
  }

  set preview(v) {
    this._preview = !!v;
    this._render();
  }

  get preview() {
    return this._preview;
  }

  _render() {
    if (!this._config || !this._hass) return;
    const ch = computeChip(this._config, this._hass);
    const hide = !this._preview && ch.hidden;
    ch.hidden = false;
    updateChip(this._chip, ch, this._config, this._hass);
    this._wrap.className = `wrap${this._config.pulse ? " pulse" : ""}`;
    // Home Assistant hides the badge's place in the row when the element says it is hidden.
    if (this.hidden !== hide) {
      this.hidden = hide;
      this.dispatchEvent(
        new CustomEvent("badge-visibility-changed", { detail: { value: !hide }, bubbles: true, composed: true }),
      );
    }
  }

  _tap() {
    if (this._chip.classList.contains("act")) fireAction(this, this._config);
  }
}

if (!customElements.get("cards-kit-chip-badge")) customElements.define("cards-kit-chip-badge", ChipBadge);
