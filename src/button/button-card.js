// custom:cards-kit-button – one button as one card: switches something (look "switch") or leads to a page (look
// "link"). With `hold` it only acts after being held for a second.
import { langOf } from "../shared.js";
import { rowsOf } from "../kpi-tile/tile.js";
import { ALERTS, hasChecks } from "./checks.js";
import {
  buttonBand,
  buttonClass,
  buttonEntities,
  buttonLabel,
  buttonText,
  computeButton,
  HOLD_MS,
  LOOKS,
  lookOf,
  STRINGS,
  tapOf,
} from "./button.js";
import { BUTTON_STYLE } from "./styles.js";
import "./editor.js";

const NOTE_MS = 1600;

/** Hands a tap to Home Assistant's action handling (toggle, navigate, perform-action, …). */
export const fireTap = (node, entity, tap_action) =>
  node.dispatchEvent(
    new CustomEvent("hass-action", {
      detail: { config: { entity, tap_action }, action: "tap" },
      bubbles: true,
      composed: true,
    }),
  );

export class ButtonCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._sig = "";
    this._note = "";
  }

  static getConfigElement() {
    return document.createElement("cards-kit-button-editor");
  }

  /** A new card starts with the first light, else the first switch. */
  static getStubConfig(hass) {
    const ids = Object.keys(hass?.states || {});
    return { entity: ids.find((k) => k.startsWith("light.")) || ids.find((k) => k.startsWith("switch.")) || "" };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    if (config.look !== undefined && !LOOKS.includes(config.look))
      throw new Error(`look must be one of ${LOOKS.join(", ")}`);
    if (config.checks !== undefined && !Array.isArray(config.checks)) throw new Error("checks must be a list");
    if (config.alert !== undefined && !ALERTS.includes(config.alert))
      throw new Error(`alert must be one of ${ALERTS.join(", ")}`);
    this._config = { ...config };
    this._stop();
    this._setNote("");
    this._sig = "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    const st = hass?.states || {};
    const sig = [
      hass?.locale?.language,
      hass?.language,
      ...buttonEntities(this._config).map((id) => `${id}=${st[id]?.state}@${st[id]?.last_updated ?? ""}`),
    ].join("|");
    if (sig !== this._sig) {
      this._sig = sig;
      this._render();
    } else for (const icon of this._icons || []) icon.hass = hass;
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return rowsOf(this._config);
  }

  getGridOptions() {
    return { columns: lookOf(this._config) === "link" ? 6 : 3, rows: 2, min_columns: 2, min_rows: 1, max_rows: 3 };
  }

  connectedCallback() {
    // The "x minutes ago" sub line and the "for x min" of a problem age without a state change.
    this._timer ??= setInterval(() => {
      if (this._config?.subline?.last_changed || hasChecks(this._config)) this._render();
    }, 60_000);
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    this._timer = undefined;
    this._stop();
    this._setNote("");
  }

  _build() {
    this.shadowRoot.innerHTML = `<style>${BUTTON_STYLE}</style><ha-card></ha-card>`;
    const card = this.shadowRoot.querySelector("ha-card");
    this._card = card;
    card.addEventListener("click", () => {
      if (this._b?.act && !this._b.hold) this._fire();
    });
    card.addEventListener("keydown", (ev) => {
      if (ev.key !== "Enter" && ev.key !== " ") return;
      ev.preventDefault();
      if (ev.repeat || !this._b?.act) return;
      if (this._b.hold) this._start();
      else this._fire();
    });
    card.addEventListener("pointerdown", (ev) => {
      if (this._b?.act && this._b.hold && ev.button === 0) this._start();
    });
    // Let go early: a hint what to do. Moved away or scrolled: nothing.
    for (const ev of ["pointerup", "keyup"]) card.addEventListener(ev, () => this._stop(true));
    for (const ev of ["pointerleave", "pointercancel", "blur"]) card.addEventListener(ev, () => this._stop());
    card.addEventListener("contextmenu", (ev) => {
      if (this._b?.hold) ev.preventDefault();
    });
  }

  /** Icon elements for the current look: the dot, or from 2 rows the large motif of a link; an arrow at 1 row. */
  _layout(b) {
    const big = b.look === "link" && b.rows > 1;
    const key = `${big}|${b.look === "link"}`;
    if (key === this._layoutKey) return;
    this._layoutKey = key;
    this._card.innerHTML = `<span class="run"></span><span class="${big ? "ghost" : "ki"}"></span><div class="tx"></div><div class="bd"></div>${
      b.look === "link" && !big ? '<span class="go"></span>' : ""
    }`;
    this._icon = document.createElement("ha-state-icon");
    this._card.querySelector(".ki, .ghost").append(this._icon);
    this._icons = [this._icon];
    const go = this._card.querySelector(".go");
    if (go) {
      const arrow = document.createElement("ha-icon");
      arrow.icon = "mdi:chevron-right";
      go.append(arrow);
    }
    this._html = "";
    this._bandHtml = "";
  }

  /** Sets a part's HTML when it changed and puts its icons in. */
  _fill(sel, html) {
    const el = this._card.querySelector(sel);
    el.innerHTML = html;
    for (const slot of el.querySelectorAll("[data-icon]")) {
      const icon = document.createElement("ha-icon");
      icon.icon = slot.dataset.icon;
      slot.append(icon);
    }
  }

  _render() {
    if (!this._config || !this._hass) return;
    if (!this._card) this._build();
    const b = computeButton(this._config, this._hass);
    this._b = b;
    this._layout(b);
    const card = this._card;
    card.className = `${buttonClass(b)}${this._hold ? " holding" : ""}`;
    card.style.setProperty("--c", b.color);
    card.style.setProperty("--s", b.levelColor || b.color);
    const html = buttonText(b, this._note);
    if (html !== this._html) {
      this._html = html;
      this._fill(".tx", html);
    }
    const band = buttonBand(b);
    if (band !== this._bandHtml) {
      this._bandHtml = band;
      this._fill(".bd", band);
    }
    const label = buttonLabel(b);
    card.title = label;
    card.setAttribute("aria-label", label);
    if (b.act) {
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", b.look === "link" ? "link" : "button");
    } else for (const a of ["tabindex", "role"]) card.removeAttribute(a);
    if (b.act && (b.on || b.off)) card.setAttribute("aria-pressed", String(b.on));
    else card.removeAttribute("aria-pressed");
    this._icon.hass = this._hass;
    this._icon.stateObj = b.stateObj;
    this._icon.icon = b.icon || undefined;
  }

  _text(key) {
    return STRINGS[langOf(this._hass, this._config)][key];
  }

  /** A text in place of the value, for a moment when `ms` is set. */
  _setNote(text, ms) {
    clearTimeout(this._noteTimer);
    if (ms) this._noteTimer = setTimeout(() => this._setNote(""), ms);
    if (this._note === text) return;
    this._note = text;
    this._render();
  }

  _start() {
    if (this._hold) return;
    this._hold = setTimeout(() => {
      this._hold = undefined;
      this._setNote(this._text("done"), NOTE_MS);
      this._render();
      this._fire();
    }, HOLD_MS);
    this._setNote(this._text("holding"));
    this._render();
  }

  _stop(hint = false) {
    if (!this._hold) return;
    clearTimeout(this._hold);
    this._hold = undefined;
    this._setNote(hint ? this._text("hold") : "", hint ? NOTE_MS : 0);
    this._render();
  }

  _fire() {
    fireTap(this, this._config.entity, tapOf(this._config));
  }
}

if (!customElements.get("cards-kit-button")) customElements.define("cards-kit-button", ButtonCard);
