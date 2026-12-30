// Look of the button and the button bar, from the theme. Type scale, icon dot and paddings are the KPI tile's, so a
// dashboard shows no extra font sizes. Classes r1/r2/r3 follow the height in grid rows.

// Text on the full color: near black or white, whichever reads better (dark where relative colors are unknown).
const ON = `
.on { --on: #1c1c1f; }
@supports (color: oklch(from red l c h)) { .on { --on: oklch(from var(--c) clamp(.2, (.585 - l) * 1000, 1) 0 0); } }`;

export const BUTTON_STYLE = `
:host { display: block; height: 100%; }
ha-card {
  --kit-text: var(--primary-text-color, #212121);
  --kit-sub: var(--secondary-text-color, #727272);
  --kit-card: var(--ha-card-background, var(--card-background-color, #fff));
  height: 100%; box-sizing: border-box; position: relative; overflow: hidden; container-type: inline-size; min-width: 0;
  display: flex; padding: 10px 12px; color: var(--kit-text); user-select: none; -webkit-user-select: none;
  -webkit-touch-callout: none; -webkit-tap-highlight-color: transparent;
  transition: transform .16s ease, background-color .28s ease, border-color .28s ease, color .28s ease;
}
ha-card.act { cursor: pointer; }
ha-card.act:active { transform: scale(.97); }
ha-card.act:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); outline-offset: 2px; }
ha-card.hold { touch-action: pan-y; }
${ON}
.ki { width: 28px; height: 28px; flex: none; border-radius: 50%; display: grid; place-items: center; position: relative;
      color: color-mix(in srgb, var(--c) 82%, var(--kit-text)); background: color-mix(in srgb, var(--c) 18%, var(--kit-card));
      --mdc-icon-size: 16px; transition: background-color .28s ease, color .28s ease; }
.ki > *, .ghost > *, .go > * { display: flex; }
.tx { min-width: 0; max-width: 100%; position: relative; display: flex; flex-direction: column; }
.kk { font-size: 12.5px; line-height: 1.3; color: var(--kit-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; transition: color .28s ease; }
.kv { font-size: 16px; font-weight: 500; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      font-variant-numeric: tabular-nums; transition: color .28s ease; }
.kv small { font-size: 12px; font-weight: 400; color: var(--kit-sub); margin-left: 4px; }
.ks { font-size: 11.5px; line-height: 1.35; color: var(--kit-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.go { flex: none; margin-left: auto; color: var(--kit-sub); --mdc-icon-size: 20px; position: relative; transition: transform .2s ease; }

/* 1 row, as the KPI tile: icon left, name above the value. */
ha-card.r1 { align-items: center; gap: 10px; padding: 6px 10px; }
ha-card.r1 .kk { font-size: 11.5px; }

/* Switch from 2 rows: icon on top, text at the bottom. */
ha-card.switch.r2, ha-card.switch.r3 { flex-direction: column; justify-content: space-between; }
ha-card.off .ki { color: var(--kit-sub); background: color-mix(in srgb, var(--kit-sub) 14%, var(--kit-card)); }
ha-card.off .kv { color: var(--kit-sub); }
ha-card.fill { --ha-card-background: var(--c); --ha-card-border-color: transparent; background: var(--c); color: var(--on); }
ha-card.fill .kk, ha-card.fill .kv small { color: var(--on); opacity: .85; }
ha-card.fill .ki { color: var(--on); background: color-mix(in srgb, var(--on) 14%, transparent); }
ha-card.dot .ki { color: var(--on); background: var(--c); }
ha-card.dot .kv { color: color-mix(in srgb, var(--c) 60%, var(--kit-text)); }

/* Link from 2 rows: the icon large behind the text, cut at the right edge. */
ha-card.link.r2, ha-card.link.r3 { background: linear-gradient(115deg, var(--kit-card) 35%, color-mix(in srgb, var(--c) 20%, var(--kit-card))); }
.ghost { position: absolute; right: -12px; top: 50%; translate: 0 -50%; pointer-events: none; --mdc-icon-size: 104px;
         color: color-mix(in srgb, var(--c) 42%, var(--kit-card)); transition: transform .3s ease; }
ha-card.link.r2 .tx, ha-card.link.r3 .tx { gap: 3px; }
ha-card.link.r2 .kk, ha-card.link.r3 .kk { line-height: 28px; }
ha-card.link.r2 .kv, ha-card.link.r3 .kv { font-size: 22px; }
ha-card.link.r2.solo .kv, ha-card.link.r3.solo .kv { margin-top: 31px; }
@container (min-width: 220px) { ha-card.link.r2 .kv, ha-card.link.r3 .kv { font-size: 28px; } }
@container (max-width: 110px) { ha-card.link.r2 .kv, ha-card.link.r3 .kv { font-size: 17px; } .ghost { --mdc-icon-size: 72px; } }
@media (hover: hover) {
  ha-card.act:hover .go { transform: translateX(3px); }
  ha-card.act:hover .ghost { transform: scale(1.05); }
}

/* Checks. All well: a small check mark before the sub line. */
.ks > [data-icon] { display: inline-flex; vertical-align: -2px; margin-right: 4px; --mdc-icon-size: 13px; }
/* A problem: the arrow goes; warn and bad tint border, surface and value exactly as on the KPI and gauge tiles. */
ha-card.alert .go { display: none; }
ha-card.warn, ha-card.bad {
  --ha-card-border-color: color-mix(in srgb, var(--c) 45%, transparent);
  --ha-card-background: color-mix(in srgb, var(--c) 8%, var(--card-background-color, #fff));
}
ha-card.link.warn .kv, ha-card.link.bad .kv { color: color-mix(in srgb, var(--c) 70%, var(--kit-text)); }
ha-card.link.warn:not(.r1), ha-card.link.bad:not(.r1) { background: linear-gradient(115deg, var(--kit-card) 35%, color-mix(in srgb, var(--c) 9%, var(--kit-card))); }
ha-card.band.warn .ghost, ha-card.band.bad .ghost { color: color-mix(in srgb, var(--c) 26%, var(--kit-card)); }
ha-card.hint.r1 .ki, ha-card.hint.motif .ghost { --c: var(--s); }

/* Band: reason and detail at the bottom in the tint of the icon dot, the same height on every button. */
.bd { display: none; }
ha-card.band:not(.r1) .bd {
  position: absolute; left: 0; right: 0; bottom: 0; height: 38px; box-sizing: border-box; padding: 0 12px; display: flex; align-items: center;
  gap: 6px; font-size: 11.5px; line-height: 15px; background: color-mix(in srgb, var(--s) 18%, var(--kit-card)); animation: kit-band .35s cubic-bezier(.3, .8, .3, 1);
}
.bi { flex: none; display: flex; flex-direction: column; align-items: center; font-weight: 500; --mdc-icon-size: 15px;
      color: color-mix(in srgb, var(--s) 82%, var(--kit-text)); }
.bi > span, .bi > span > * { display: flex; }
.bl { flex: 1; min-width: 0; max-height: 30px; overflow: hidden; }
.br { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; overflow-wrap: anywhere; font-weight: 500; }
.bq { display: block; color: var(--kit-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
@container (max-width: 110px) { ha-card.band:not(.r1) .bd { padding: 0 8px; } }
@container (max-width: 75px) { ha-card.band:not(.r1) .bd { padding: 0 6px; gap: 4px; } }
@keyframes kit-band { from { transform: translateY(100%); } }

/* Motif: the warning sign in place of the motif, the reason in place of the value, on up to two lines. */
ha-card.motif:not(.r1) .ghost { color: color-mix(in srgb, var(--c) 62%, var(--kit-card)); animation: kit-motif .35s ease; }
ha-card.motif:not(.r1) .kv { font-size: 22px; white-space: normal; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; padding-bottom: .1em; margin-bottom: -.1em; max-width: calc(100% - 66px); }
@container (max-width: 180px) {
  ha-card.motif:not(.r1) .kv { font-size: 17px; max-width: none; }
  ha-card.motif:not(.r1) .ghost { top: auto; bottom: -14px; translate: none; --mdc-icon-size: 72px; }
}
@container (max-width: 110px) { ha-card.motif:not(.r1) .kv { font-size: 16px; } }
@container (max-width: 75px) { ha-card.motif:not(.r1) .kv { font-size: 12.5px; } ha-card.motif:not(.r1) .ghost { --mdc-icon-size: 56px; } }
@keyframes kit-motif { from { transform: scale(.6); opacity: 0; } }

/* Pulse, critical only: the ring of the chips. */
ha-card.pulse { animation: kit-button-pulse 3s ease-out infinite; }
@keyframes kit-button-pulse {
  0% { box-shadow: 0 0 0 0 color-mix(in srgb, var(--c) 40%, transparent); }
  70%, 100% { box-shadow: 0 0 0 8px color-mix(in srgb, var(--c) 0%, transparent); }
}

/* Hold: the color runs through in one second; let go early and it runs back. */
.run { position: absolute; inset: 0; transform: scaleX(0); transform-origin: left; pointer-events: none;
       background: color-mix(in srgb, var(--c) 30%, var(--kit-card)); transition: transform .25s ease-out; }
ha-card.fill .run { background: color-mix(in srgb, var(--on) 18%, transparent); }
ha-card.holding .run { transform: scaleX(1); transition: transform 1s linear; }

ha-card.na .ki, ha-card.na .tx, ha-card.na .ghost { opacity: .6; }
ha-card.na .kk + .kv { font-size: 14px; font-weight: 400; color: var(--kit-sub); }
@media (prefers-reduced-motion: reduce) {
  ha-card, ha-card * { transition: none !important; animation: none !important; }
  ha-card.act:active { transform: none; }
  ha-card.holding .run { transition: transform 1s steps(4) !important; }
}
`;

export const BAR_STYLE = `
:host { display: block; height: 100%; }
ha-card {
  --kit-text: var(--primary-text-color, #212121);
  --kit-sub: var(--secondary-text-color, #727272);
  --kit-card: var(--ha-card-background, var(--card-background-color, #fff));
  height: 100%; min-height: 56px; box-sizing: border-box; position: relative; display: flex; gap: 4px; padding: 4px;
}
button {
  all: unset; box-sizing: border-box; flex: 1 1 0; min-width: 0; padding: 0 2px; position: relative; cursor: pointer;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px;
  border-radius: max(4px, calc(var(--ha-card-border-radius, 12px) - 4px)); color: var(--kit-sub);
  font-size: 11.5px; font-weight: 500; line-height: 1.3; --mdc-icon-size: 20px; transition: color .25s ease, background-color .25s ease;
  -webkit-tap-highlight-color: transparent; user-select: none; -webkit-user-select: none;
}
button:focus-visible { outline: 2px solid var(--primary-color, #03a9f4); }
button:disabled { cursor: default; opacity: .5; }
button.active { color: color-mix(in srgb, var(--c) 72%, var(--kit-text)); }
.ic { display: flex; } .ic > * { display: flex; }
.lb { max-width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lb:empty { display: none; }
/* One active entry: a marker that glides there. Several (switches): each has its own background. */
.thumb { position: absolute; top: 4px; bottom: 4px; left: 4px; width: calc((100% - 8px - (var(--n) - 1) * 4px) / var(--n));
         border-radius: max(4px, calc(var(--ha-card-border-radius, 12px) - 4px));
         background: color-mix(in srgb, var(--c) 20%, var(--kit-card)); transform: translateX(calc(var(--i) * (100% + 4px))); opacity: 0;
         transition: transform .32s cubic-bezier(.3, .8, .3, 1), background-color .3s ease, opacity .2s ease; }
.one .thumb { opacity: 1; }
.many button.active { background: color-mix(in srgb, var(--c) 20%, var(--kit-card)); }
.empty { margin: auto; font-size: 12.5px; color: var(--kit-sub); }
@media (prefers-reduced-motion: reduce) { .thumb, button { transition: none; } }
`;
