// One chip's element, shared by the chips card and the chip badge: made once, then updated in place so the color,
// height and fold transitions run.
import { chipClass, chipLabel, chipText, tapOf } from "./chip.js";

/** A new chip element: the icon dot with Home Assistant's own icon element and the text box. */
export function makeChip() {
  const el = document.createElement("span");
  el.innerHTML = `<span class="ic"></span><span class="tx"></span>`;
  el._icon = document.createElement("ha-state-icon");
  el.querySelector(".ic").append(el._icon);
  return el;
}

/** Brings a chip element to what `ch` shows. A chip without a value (not found, unavailable) cannot be tapped. */
export function updateChip(el, ch, config, hass) {
  const act = !ch.na && !ch.hidden && tapOf(config).action !== "none";
  el.className = chipClass(ch, act);
  el.style.setProperty("--c", ch.color);
  const label = chipLabel(ch);
  el.title = label;
  if (act) {
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", label);
  } else {
    for (const a of ["role", "tabindex"]) el.removeAttribute(a);
    el.setAttribute("aria-label", label);
  }
  el.setAttribute("aria-hidden", ch.hidden ? "true" : "false");
  const html = chipText(ch);
  const tx = el.querySelector(".tx");
  if (tx._html !== html) {
    tx._html = html;
    tx.innerHTML = html;
  }
  el._icon.hass = hass;
  el._icon.stateObj = ch.stateObj;
  el._icon.icon = ch.icon || undefined;
}

/** Hands a tap to Home Assistant's action handling (more-info by default, navigate, perform-action, …). */
export function fireAction(node, config) {
  node.dispatchEvent(
    new CustomEvent("hass-action", {
      detail: { config: { entity: config.entity, tap_action: tapOf(config) }, action: "tap" },
      bubbles: true,
      composed: true,
    }),
  );
}
