// custom:cards-kit-button-bar – several pages, scenes or options in one card; a marker glides to the active one.
import { langOf } from "../shared.js";
import { computeBar } from "./bar.js";
import { fireTap } from "./button-card.js";
import { BAR_STYLE } from "./styles.js";
import "./editor.js";

const EMPTY = { de: "Einträge hinzufügen", en: "Add entries" };

export class ButtonBarCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._sig = "";
    this._moved = () => this._render();
  }

  static getConfigElement() {
    return document.createElement("cards-kit-button-bar-editor");
  }

  /** A new card starts with up to four scenes, else a link to the start page. */
  static getStubConfig(hass) {
    const scenes = Object.keys(hass?.states || {}).filter((k) => k.startsWith("scene."));
    if (scenes.length > 1) return { items: scenes.slice(0, 4).map((entity) => ({ entity })) };
    return { items: [{ name: "Home", icon: "mdi:home", tap_action: { action: "navigate", navigation_path: "/" } }] };
  }

  setConfig(config) {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    if (config.items !== undefined && !Array.isArray(config.items)) throw new Error("items must be a list");
    this._config = { ...config, items: (config.items || []).filter((i) => i && typeof i === "object") };
    this._build();
    this._sig = "";
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    const st = hass?.states || {};
    const sig = [
      hass?.locale?.language,
      hass?.language,
      ...(this._config?.items || []).map(({ entity: id }) =>
        id ? `${id}=${st[id]?.state}@${st[id]?.last_updated ?? ""}` : "",
      ),
    ].join("|");
    if (sig !== this._sig) {
      this._sig = sig;
      this._render();
    }
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return 1;
  }

  getGridOptions() {
    return { columns: 12, rows: 1, min_columns: 4, min_rows: 1, max_rows: 2 };
  }

  // Home Assistant tells about a page change with location-changed; popstate covers the browser's back button.
  connectedCallback() {
    for (const ev of ["location-changed", "popstate"]) window.addEventListener(ev, this._moved);
    this._render();
  }

  disconnectedCallback() {
    for (const ev of ["location-changed", "popstate"]) window.removeEventListener(ev, this._moved);
  }

  _build() {
    this.shadowRoot.innerHTML = `<style>${BAR_STYLE}</style><ha-card><span class="thumb"></span></ha-card>`;
    this._card = this.shadowRoot.querySelector("ha-card");
    this._els = this._config.items.map((_, i) => {
      const el = document.createElement("button");
      el.type = "button";
      el.innerHTML = `<span class="ic"></span><span class="lb"></span>`;
      el.addEventListener("click", () => {
        const it = this._items?.[i];
        if (it?.act) fireTap(this, this._config.items[i].entity, it.tap);
      });
      this._card.append(el);
      return el;
    });
  }

  _render() {
    if (!this._config || !this._hass || !this._card) return;
    const items = computeBar(this._config, this._hass, window.location.pathname);
    this._items = items;
    const on = items.flatMap((it, i) => (it.active ? [i] : []));
    this._card.className = on.length === 1 ? "one" : on.length > 1 ? "many" : "";
    this._card.style.setProperty("--n", String(items.length || 1));
    if (on.length === 1) {
      this._card.style.setProperty("--i", String(on[0]));
      this._card.style.setProperty("--c", items[on[0]].color);
    }
    items.forEach((it, i) => {
      const el = this._els[i];
      el.className = it.active ? "active" : "";
      el.disabled = !it.act;
      el.style.setProperty("--c", it.color);
      el.title = [it.name, it.note].filter(Boolean).join(": ");
      if (it.page) it.active ? el.setAttribute("aria-current", "page") : el.removeAttribute("aria-current");
      else el.setAttribute("aria-pressed", String(it.active));
      el.querySelector(".lb").textContent = it.name;
      const ic = el.querySelector(".ic");
      if (it.showIcon) {
        el._icon ??= document.createElement("ha-state-icon");
        if (el._icon.parentNode !== ic) ic.append(el._icon);
        el._icon.hass = this._hass;
        el._icon.stateObj = it.stateObj;
        el._icon.icon = it.icon || undefined;
      } else el._icon?.remove();
    });
    let empty = this._card.querySelector(".empty");
    if (!items.length) {
      if (!empty) {
        empty = document.createElement("div");
        empty.className = "empty";
        this._card.append(empty);
      }
      empty.textContent = EMPTY[langOf(this._hass, this._config)];
    } else empty?.remove();
  }
}

if (!customElements.get("cards-kit-button-bar")) customElements.define("cards-kit-button-bar", ButtonBarCard);
