// Look of the chips: a pill on the theme's card with the KPI tile's round tinted icon dot. 36 px high, 44 px in a row
// with a two-line chip; always 36 px as a badge (as Home Assistant's own badges). warn/bad tint border, background and
// value; the optional pulse is a ring growing out of the chip.
export const CHIP_STYLE = `
.chip {
  --kit-text: var(--primary-text-color, #212121);
  --kit-sub: var(--secondary-text-color, #727272);
  --kit-card: var(--ha-card-background, var(--card-background-color, #fff));
  --h: 36px; --dot: 24px; --ico: 14px;
  flex: none; display: inline-flex; align-items: center; gap: 7px; box-sizing: border-box; position: relative; overflow: hidden;
  height: var(--h); max-width: 260px; padding: 0 13px 0 calc((var(--h) - var(--dot)) / 2 - 1px); border-radius: calc(var(--h) / 2);
  background: var(--kit-card); border: 1px solid var(--divider-color, rgba(127, 127, 127, .25));
  color: var(--kit-text); font-size: 13px; font-weight: 500; line-height: 1.1; white-space: nowrap; font-variant-numeric: tabular-nums;
  -webkit-tap-highlight-color: transparent; user-select: none;
  transition: transform .18s ease, height .35s ease, background-color .4s ease, border-color .4s ease, opacity .4s ease,
    max-width .45s ease, padding .45s ease, margin .45s ease;
}
.chip.act { cursor: pointer; }
.chip.act:active { transform: scale(.96); }
.chip.act:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
.chip .ic { flex: none; width: var(--dot); height: var(--dot); display: grid; place-items: center; border-radius: 50%;
            --mdc-icon-size: var(--ico); transition: width .35s ease, height .35s ease;
            color: color-mix(in srgb, var(--c) 82%, var(--kit-text)); background: color-mix(in srgb, var(--c) 18%, var(--kit-card)); }
.chip .ic > * { display: flex; }
.chip .tx { display: flex; flex-direction: column; justify-content: center; gap: 2px; min-width: 0; overflow: hidden; }
.chip .tx:empty { display: none; }
.chip .vl { overflow: hidden; text-overflow: ellipsis; }
.chip .vl small { font-size: 11px; font-weight: 400; color: var(--kit-sub); margin-left: 2px; }
.chip .nm { font-size: 10.5px; font-weight: 400; color: var(--kit-sub); overflow: hidden; text-overflow: ellipsis; }
.chip.only { width: var(--h); padding: 0; justify-content: center; }

.chip.warn, .chip.bad { border-color: color-mix(in srgb, var(--c) 45%, transparent); background: color-mix(in srgb, var(--c) 10%, var(--kit-card)); }
.chip.warn .vl, .chip.bad .vl { color: color-mix(in srgb, var(--c) 70%, var(--kit-text)); }
.chip.off .vl { color: var(--kit-sub); font-weight: 400; }
.chip.na { opacity: .6; }
.chip.na .vl { font-weight: 400; color: var(--kit-sub); }
/* Hidden by show: active / alert: folds away and the others move up. */
.chip.gone { max-width: 0; width: 0; padding-left: 0; padding-right: 0; border-width: 0; opacity: 0; margin-right: -8px; pointer-events: none; }

/* Pulse on warn/bad: a ring grows out of the chip and fades; tint and dot breathe lightly. Warn every 4 s, bad 3 s. */
.pulse .chip.warn, .pulse .chip.bad { animation: kit-chip-glow 4s ease-out infinite; }
.pulse .chip.warn .ic, .pulse .chip.bad .ic { animation: kit-chip-dot 4s ease-in-out infinite; }
.pulse .chip.bad, .pulse .chip.bad .ic { animation-duration: 3s; }
@keyframes kit-chip-glow {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--c) 38%, transparent); background-color: color-mix(in srgb, var(--c) 10%, var(--kit-card)); }
  30% { background-color: color-mix(in srgb, var(--c) 15%, var(--kit-card)); }
  70%, 100% { box-shadow: 0 0 0 7px color-mix(in srgb, var(--c) 0%, transparent); background-color: color-mix(in srgb, var(--c) 10%, var(--kit-card)); }
}
@keyframes kit-chip-dot { 0%, 100% { transform: scale(1); } 30% { transform: scale(1.05); } }
@media (prefers-reduced-motion: reduce) {
  .chip, .chip .ic { animation: none !important; transition: none !important; }
}
`;

/** The chips card: one row, its alignment from --al; the tall class gives every chip the two-line height. */
export const ROW_STYLE = `
:host { display: block; }
:host([hidden]) { display: none; }
.row { display: flex; flex-wrap: wrap; gap: 8px; align-items: stretch; justify-content: var(--al, flex-start); }
/* Swipe instead of wrapping: room around the chips for the pulse ring, a soft fade at the right edge. */
.row.scroll { flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; padding: 8px; margin: -8px;
              mask-image: linear-gradient(90deg, #000 calc(100% - 32px), transparent); }
.row.scroll::-webkit-scrollbar { display: none; }
.sp { flex: 1 1 0; min-width: 0; }
.empty { font-size: 13px; color: var(--secondary-text-color, #727272); padding: 8px 4px; }
${CHIP_STYLE}
.row.tall .chip { --h: 44px; --dot: 28px; --ico: 16px; }
.row.tall .chip:not(.only):not(.gone) { padding-right: 15px; }`;

/** A single chip as a badge: always 36 px; with a name the two lines are smaller to fit. */
export const BADGE_STYLE = `
:host { display: inline-block; }
:host([hidden]) { display: none; }
${CHIP_STYLE}
.chip .tx { gap: 1px; }
.chip .nm { font-size: 10px; line-height: 1; }
.chip.two .vl { font-size: 12px; line-height: 1.1; }`;
